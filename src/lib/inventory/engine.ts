import type { InventoryRule } from '@prisma/client';
import prisma from '../db';

export type ComputedStockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'BACKORDER' | 'DISCONTINUED';

export async function getActiveInventoryRule(): Promise<InventoryRule | null> {
  return prisma.inventoryRule.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });
}

export function computeStockStatus(
  quantity: number,
  threshold: number,
  allowBackorder = false,
  discontinued = false
): ComputedStockStatus {
  if (discontinued) return 'DISCONTINUED';
  if (quantity <= 0) return allowBackorder ? 'BACKORDER' : 'OUT_OF_STOCK';
  if (quantity <= threshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

export async function updateProductInventory(productId: string): Promise<void> {
  const rule = await getActiveInventoryRule();
  const threshold = rule?.lowStockThreshold ?? 5;
  const allowBackorder = rule?.allowBackorder ?? false;

  const distributorProducts = await prisma.distributorProduct.findMany({
    where: { productId, isMatched: true },
    include: { inventory: true },
  });

  let totalQuantity = 0;
  for (const dp of distributorProducts) {
    if (dp.inventory.length > 0) {
      totalQuantity += dp.inventory.reduce((sum, inv) => sum + inv.quantity, 0);
    } else {
      totalQuantity += dp.stockQuantity;
    }
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return;

  const stockStatus = computeStockStatus(
    totalQuantity,
    threshold,
    allowBackorder,
    product.stockStatus === 'DISCONTINUED'
  );

  const hideOutOfStock = rule?.hideOutOfStock ?? false;
  const isVisible =
    stockStatus === 'OUT_OF_STOCK' && hideOutOfStock ? false : product.isVisible;

  await prisma.product.update({
    where: { id: productId },
    data: {
      stockQuantity: totalQuantity,
      stockStatus,
      isVisible,
    },
  });
}

export async function checkStockAtCheckout(
  productId: string,
  requestedQty: number
): Promise<{ available: boolean; message?: string }> {
  const rule = await getActiveInventoryRule();
  if (!rule?.recheckAtCheckout) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return { available: false, message: 'Product not found' };
    if (product.stockQuantity < requestedQty) {
      return { available: false, message: 'Insufficient stock' };
    }
    return { available: true };
  }

  await updateProductInventory(productId);
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { available: false, message: 'Product not found' };

  if (product.stockStatus === 'OUT_OF_STOCK') {
    return { available: false, message: 'Product is out of stock' };
  }
  if (product.stockQuantity < requestedQty) {
    return {
      available: false,
      message: `Only ${product.stockQuantity} units available`,
    };
  }
  return { available: true };
}
