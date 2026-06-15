import type { Product, ProductImage, Brand, Category } from '@prisma/client';
import prisma from '../db';

export interface ComplianceCheckResult {
  productId?: string;
  type: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  message: string;
  field?: string;
}

type ProductWithRelations = Product & {
  brand: Brand;
  category: Category;
  images: ProductImage[];
};

export function validateProductForFeed(
  product: ProductWithRelations
): ComplianceCheckResult[] {
  const issues: ComplianceCheckResult[] = [];

  if (!product.title || product.title.length < 10) {
    issues.push({
      productId: product.id,
      type: 'LOW_QUALITY_TITLE',
      severity: 'ERROR',
      message: 'Product title is missing or too short (min 10 characters)',
      field: 'title',
    });
  }

  if (!product.description || product.description.length < 50) {
    issues.push({
      productId: product.id,
      type: 'LOW_QUALITY_DESCRIPTION',
      severity: 'ERROR',
      message: 'Product description is missing or too short (min 50 characters)',
      field: 'description',
    });
  }

  if (product.images.length === 0 && !product.allowMissingImage) {
    issues.push({
      productId: product.id,
      type: 'MISSING_IMAGE',
      severity: 'ERROR',
      message: 'Product has no images',
      field: 'image_link',
    });
  }

  if (!product.brand?.name) {
    issues.push({
      productId: product.id,
      type: 'MISSING_BRAND',
      severity: 'ERROR',
      message: 'Product brand is missing',
      field: 'brand',
    });
  }

  if (!product.gtin && !product.upc && !product.ean && !product.manufacturerPartNumber) {
    issues.push({
      productId: product.id,
      type: 'MISSING_IDENTIFIER',
      severity: 'ERROR',
      message: 'Missing GTIN, UPC, EAN, or MPN',
      field: 'gtin',
    });
  }

  if (!product.condition) {
    issues.push({
      productId: product.id,
      type: 'MISSING_CONDITION',
      severity: 'ERROR',
      message: 'Product condition is not set',
      field: 'condition',
    });
  }

  if (!product.googleProductCategory && !product.category?.googleProductCategory) {
    issues.push({
      productId: product.id,
      type: 'MISSING_GOOGLE_CATEGORY',
      severity: 'WARNING',
      message: 'Google product category is not mapped',
      field: 'google_product_category',
    });
  }

  if (!product.returnPolicyLabel) {
    issues.push({
      productId: product.id,
      type: 'MISSING_RETURN_POLICY',
      severity: 'WARNING',
      message: 'Return policy label is not set',
      field: 'return_policy_label',
    });
  }

  if (!product.shippingLabel) {
    issues.push({
      productId: product.id,
      type: 'MISSING_SHIPPING_DATA',
      severity: 'WARNING',
      message: 'Shipping label is not set',
      field: 'shipping_label',
    });
  }

  if (Number(product.price) <= 0) {
    issues.push({
      productId: product.id,
      type: 'INVALID_PRICE',
      severity: 'ERROR',
      message: 'Product price must be greater than zero',
      field: 'price',
    });
  }

  if (product.salePrice && Number(product.salePrice) >= Number(product.price)) {
    issues.push({
      productId: product.id,
      type: 'PRICE_MISMATCH',
      severity: 'ERROR',
      message: 'Sale price must be lower than regular price',
      field: 'sale_price',
    });
  }

  if (!product.isActive || !product.isVisible) {
    issues.push({
      productId: product.id,
      type: 'NOT_INDEXABLE',
      severity: 'INFO',
      message: 'Product is not active or visible',
      field: 'isActive',
    });
  }

  return issues;
}

export async function runSiteComplianceChecks(): Promise<ComplianceCheckResult[]> {
  const issues: ComplianceCheckResult[] = [];

  const settings = await prisma.storeSettings.findFirst();
  if (!settings?.businessAddress) {
    issues.push({
      type: 'MISSING_BUSINESS_ADDRESS',
      severity: 'ERROR',
      message: 'Business address is not configured in store settings',
    });
  }
  if (!settings?.supportEmail) {
    issues.push({
      type: 'MISSING_CONTACT_EMAIL',
      severity: 'ERROR',
      message: 'Support email is not configured',
    });
  }
  if (!settings?.supportPhone) {
    issues.push({
      type: 'MISSING_CONTACT_PHONE',
      severity: 'WARNING',
      message: 'Support phone number is not configured',
    });
  }

  const requiredPolicies = [
    'SHIPPING',
    'RETURN_REFUND',
    'PRIVACY',
    'TERMS',
    'WARRANTY',
    'PAYMENT',
    'CANCELLATION',
    'CONTACT_SUPPORT',
  ];
  const policies = await prisma.policyPage.findMany({
    where: { isPublished: true },
  });
  const publishedTypes = policies.map((p) => p.type);

  for (const required of requiredPolicies) {
    if (!publishedTypes.includes(required as never)) {
      issues.push({
        type: 'MISSING_POLICY_PAGE',
        severity: 'ERROR',
        message: `Policy page "${required}" is missing or not published`,
      });
    }
  }

  // Check duplicate titles
  const duplicates = await prisma.$queryRaw<Array<{ title: string; count: bigint }>>`
    SELECT title, COUNT(*) as count FROM "Product"
    WHERE "isActive" = true GROUP BY title HAVING COUNT(*) > 1
  `;
  for (const dup of duplicates) {
    issues.push({
      type: 'DUPLICATE_TITLE',
      severity: 'WARNING',
      message: `Duplicate product title: "${dup.title}" (${dup.count} products)`,
      field: 'title',
    });
  }

  return issues;
}

export async function runFullComplianceCheck(): Promise<{
  productIssues: ComplianceCheckResult[];
  siteIssues: ComplianceCheckResult[];
  summary: { errors: number; warnings: number; info: number };
}> {
  const products = await prisma.product.findMany({
    where: { isActive: true, feedEligible: true },
    include: { brand: true, category: true, images: true },
  });

  const productIssues: ComplianceCheckResult[] = [];
  for (const product of products) {
    productIssues.push(...validateProductForFeed(product));
  }

  const siteIssues = await runSiteComplianceChecks();
  const allIssues = [...productIssues, ...siteIssues];

  const summary = {
    errors: allIssues.filter((i) => i.severity === 'ERROR').length,
    warnings: allIssues.filter((i) => i.severity === 'WARNING').length,
    info: allIssues.filter((i) => i.severity === 'INFO').length,
  };

  // Persist issues
  await prisma.complianceIssue.deleteMany({ where: { isResolved: false } });
  for (const issue of allIssues) {
    await prisma.complianceIssue.create({
      data: {
        productId: issue.productId,
        type: issue.type,
        severity: issue.severity,
        message: issue.message,
        field: issue.field,
      },
    });
  }

  return { productIssues, siteIssues, summary };
}

export async function generateValidatedFeed(): Promise<{
  items: import('./feed-generator').GoogleMerchantItem[];
  errors: ComplianceCheckResult[];
  validCount: number;
  excludedCount: number;
}> {
  const settings = await prisma.storeSettings.findFirst();
  const shippingCost = Number(settings?.defaultShippingCost ?? 9.99);

  const products = await prisma.product.findMany({
    where: { isActive: true, isVisible: true, feedEligible: true },
    include: { brand: true, category: true, images: true },
  });

  const { productToFeedItem } = await import('./feed-generator');
  const items: import('./feed-generator').GoogleMerchantItem[] = [];
  const errors: ComplianceCheckResult[] = [];
  let excludedCount = 0;

  for (const product of products) {
    const issues = validateProductForFeed(product);
    const hasErrors = issues.some((i) => i.severity === 'ERROR');

    if (hasErrors) {
      errors.push(...issues.filter((i) => i.severity === 'ERROR'));
      excludedCount++;
      continue;
    }

    items.push(productToFeedItem(product, shippingCost));
  }

  return { items, errors, validCount: items.length, excludedCount };
}
