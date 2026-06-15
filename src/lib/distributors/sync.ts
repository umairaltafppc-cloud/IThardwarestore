import prisma from '../db';
import { getDistributorAdapter } from './registry';
import type { DistributorProduct, SyncResult } from './types';
import { slugify } from '../utils';
import { calculatePriceFromCost, getActivePricingRules } from '../pricing/engine';
import { computeStockStatus } from '../inventory/engine';
import { ProductCondition } from '@prisma/client';

function mapCondition(condition?: string): ProductCondition {
  const map: Record<string, ProductCondition> = {
    NEW: 'NEW',
    REFURBISHED: 'REFURBISHED',
    'OPEN BOX': 'OPEN_BOX',
    OPEN_BOX: 'OPEN_BOX',
    USED: 'USED',
  };
  return map[condition?.toUpperCase() || 'NEW'] || 'NEW';
}

async function matchProduct(dp: DistributorProduct, brandId?: string) {
  const conditions = [];
  if (dp.upc) conditions.push({ upc: dp.upc });
  if (dp.gtin) conditions.push({ gtin: dp.gtin });
  if (dp.ean) conditions.push({ ean: dp.ean });
  if (dp.manufacturerPartNumber)
    conditions.push({ manufacturerPartNumber: dp.manufacturerPartNumber });

  if (conditions.length === 0) return null;

  return prisma.product.findFirst({
    where: { OR: conditions },
  });
}

async function findOrCreateBrand(brandName: string) {
  const slug = slugify(brandName);
  let brand = await prisma.brand.findUnique({ where: { slug } });
  if (!brand) {
    brand = await prisma.brand.create({
      data: { name: brandName, slug },
    });
  }
  return brand;
}

async function findCategoryByName(categoryName?: string) {
  if (!categoryName) return null;
  const slug = slugify(categoryName);
  return prisma.category.findUnique({ where: { slug } });
}

export async function syncDistributor(distributorId: string, triggeredBy?: string): Promise<SyncResult> {
  const result: SyncResult = {
    productsImported: 0,
    productsUpdated: 0,
    productsSkipped: 0,
    productsErrored: 0,
    inventoryUpdates: 0,
    pricingUpdates: 0,
    errors: [],
  };

  const syncLog = await prisma.distributorSyncLog.create({
    data: {
      distributorId,
      status: 'RUNNING',
      triggeredBy,
    },
  });

  try {
    const adapter = await getDistributorAdapter(distributorId);
    await adapter.authenticate();

    const [products, inventory, pricing] = await Promise.all([
      adapter.fetchProducts(),
      adapter.fetchInventory(),
      adapter.fetchPricing(),
    ]);

    const pricingRules = await getActivePricingRules();
    const inventoryRule = await prisma.inventoryRule.findFirst({
      where: { isActive: true },
    });

    for (const dp of products) {
      try {
        const existingDp = await prisma.distributorProduct.findUnique({
          where: {
            distributorId_distributorSku: {
              distributorId,
              distributorSku: dp.distributorSku,
            },
          },
        });

        const pricingData = pricing.find((p) => p.distributorSku === dp.distributorSku);
        const inventoryData = inventory.filter((i) => i.distributorSku === dp.distributorSku);
        const totalStock =
          inventoryData.length > 0
            ? inventoryData.reduce((sum, i) => sum + i.quantity, 0)
            : dp.stockQuantity || 0;

        const distributorProductData = {
          distributorId,
          distributorSku: dp.distributorSku,
          manufacturer: dp.manufacturer,
          brand: dp.brand,
          manufacturerPartNumber: dp.manufacturerPartNumber,
          upc: dp.upc,
          gtin: dp.gtin,
          ean: dp.ean,
          productTitle: dp.productTitle,
          productDescription: dp.productDescription,
          shortDescription: dp.shortDescription,
          category: dp.category,
          subcategory: dp.subcategory,
          specs: dp.specs || undefined,
          cost: pricingData?.cost ?? dp.cost,
          msrp: pricingData?.msrp ?? dp.msrp,
          mapPrice: pricingData?.mapPrice ?? dp.mapPrice,
          stockQuantity: totalStock,
          warehouseLocation: dp.warehouseLocation,
          estimatedShippingDays: dp.estimatedShippingDays,
          imageUrls: dp.imageUrls || [],
          weight: dp.weight,
          dimensions: dp.dimensions || undefined,
          warranty: dp.warranty,
          condition: mapCondition(dp.condition),
          discontinuedStatus: dp.discontinuedStatus || false,
          isStaged: true,
          lastUpdated: new Date(),
        };

        let distributorProduct;
        if (existingDp) {
          distributorProduct = await prisma.distributorProduct.update({
            where: { id: existingDp.id },
            data: distributorProductData,
          });
          result.productsUpdated++;
        } else {
          distributorProduct = await prisma.distributorProduct.create({
            data: distributorProductData,
          });
          result.productsImported++;
        }

        // Update inventory records
        for (const inv of inventoryData) {
          await prisma.distributorInventory.upsert({
            where: {
              distributorProductId_warehouseLocation: {
                distributorProductId: distributorProduct.id,
                warehouseLocation: inv.warehouseLocation,
              },
            },
            create: {
              distributorProductId: distributorProduct.id,
              warehouseLocation: inv.warehouseLocation,
              quantity: inv.quantity,
              reservedQuantity: inv.reservedQuantity || 0,
            },
            update: {
              quantity: inv.quantity,
              reservedQuantity: inv.reservedQuantity || 0,
              lastUpdated: new Date(),
            },
          });
          result.inventoryUpdates++;
        }

        if (pricingData) {
          await prisma.distributorPricing.create({
            data: {
              distributorProductId: distributorProduct.id,
              cost: pricingData.cost,
              msrp: pricingData.msrp,
              mapPrice: pricingData.mapPrice,
              currency: pricingData.currency || 'USD',
            },
          });
          result.pricingUpdates++;
        }

        // Match or create catalog product
        let product = await matchProduct(dp);
        if (!product && dp.brand) {
          const brand = await findOrCreateBrand(dp.brand);
          const category =
            (await findCategoryByName(dp.category)) ||
            (await prisma.category.findFirst({ where: { slug: 'accessories' } }));

          if (category) {
            const cost = Number(pricingData?.cost ?? dp.cost ?? 0);
            const pricing = calculatePriceFromCost(cost, pricingRules);
            const threshold = inventoryRule?.lowStockThreshold ?? 5;
            const stockStatus = computeStockStatus(
              totalStock,
              threshold,
              inventoryRule?.allowBackorder
            );

            const sku = `TS-${dp.distributorSku}`;
            product = await prisma.product.create({
              data: {
                title: dp.productTitle,
                slug: slugify(`${dp.productTitle}-${sku}`),
                sku,
                brandId: brand.id,
                categoryId: category.id,
                modelNumber: dp.manufacturerPartNumber,
                manufacturerPartNumber: dp.manufacturerPartNumber,
                upc: dp.upc,
                gtin: dp.gtin,
                ean: dp.ean,
                shortDescription: dp.shortDescription,
                description: dp.productDescription || dp.productTitle,
                condition: mapCondition(dp.condition),
                price: pricing.price,
                cost,
                msrp: dp.msrp,
                mapPrice: dp.mapPrice,
                stockQuantity: totalStock,
                stockStatus,
                weight: dp.weight,
                warranty: dp.warranty,
                shippingEstimateDays: dp.estimatedShippingDays || 3,
                preferredDistributorId: distributorId,
                isActive: !pricing.isHidden,
                isVisible: !pricing.isHidden,
                isQuoteOnly: pricing.isQuoteOnly,
                feedEligible: false,
              },
            });

            if (dp.imageUrls?.length) {
              await prisma.productImage.createMany({
                data: dp.imageUrls.map((url, i) => ({
                  productId: product!.id,
                  url,
                  altText: dp.productTitle,
                  sortOrder: i,
                  isPrimary: i === 0,
                })),
              });
            }

            if (dp.specs) {
              await prisma.productSpecification.createMany({
                data: Object.entries(dp.specs).map(([name, value], i) => ({
                  productId: product!.id,
                  name,
                  value,
                  sortOrder: i,
                })),
              });
            }
          }
        }

        if (product) {
          await prisma.distributorProduct.update({
            where: { id: distributorProduct.id },
            data: { productId: product.id, isMatched: true, isStaged: false },
          });
        }
      } catch (err) {
        result.productsErrored++;
        result.errors.push(
          `${dp.distributorSku}: ${err instanceof Error ? err.message : 'Unknown error'}`
        );
      }
    }

    await prisma.distributor.update({
      where: { id: distributorId },
      data: { lastSyncAt: new Date() },
    });

    await prisma.distributorSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: result.productsErrored > 0 ? 'PARTIAL' : 'COMPLETED',
        completedAt: new Date(),
        productsImported: result.productsImported,
        productsUpdated: result.productsUpdated,
        productsSkipped: result.productsSkipped,
        productsErrored: result.productsErrored,
        inventoryUpdates: result.inventoryUpdates,
        pricingUpdates: result.pricingUpdates,
        errorDetails: result.errors.length > 0 ? result.errors : undefined,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Sync failed';
    result.errors.push(message);

    await prisma.distributorSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: 'FAILED',
        completedAt: new Date(),
        errorMessage: message,
        errorDetails: result.errors,
      },
    });
  }

  return result;
}
