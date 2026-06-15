import type { PricingRule, Product } from '@prisma/client';
import prisma from '../db';

export interface PricingResult {
  price: number;
  salePrice: number | null;
  isQuoteOnly: boolean;
  isHidden: boolean;
  appliedRules: string[];
}

export async function getActivePricingRules(): Promise<PricingRule[]> {
  return prisma.pricingRule.findMany({
    where: { isActive: true },
    orderBy: { priority: 'desc' },
  });
}

export function calculatePriceFromCost(
  cost: number,
  rules: PricingRule[],
  product?: Partial<Product>
): PricingResult {
  const appliedRules: string[] = [];
  let markupPercent = 15;
  let minMargin = 0;
  let enforceMap = true;
  let hideBelowMargin = false;
  let quoteOnlyBelowMargin = false;
  let roundTo: number | null = null;

  for (const rule of rules) {
    const matches =
      rule.type === 'GLOBAL' ||
      (rule.type === 'CATEGORY' && rule.categoryId === product?.categoryId) ||
      (rule.type === 'BRAND' && rule.brandId === product?.brandId) ||
      (rule.type === 'PRODUCT' && rule.productId === product?.id) ||
      (rule.type === 'COST_TIER' &&
        rule.costMin != null &&
        rule.costMax != null &&
        cost >= Number(rule.costMin) &&
        cost <= Number(rule.costMax));

    if (!matches) continue;

    if (rule.markupPercent != null) {
      markupPercent = Number(rule.markupPercent);
      appliedRules.push(rule.name);
    }
    if (rule.minMargin != null) minMargin = Number(rule.minMargin);
    if (rule.enforceMap) enforceMap = true;
    if (rule.hideBelowMargin) hideBelowMargin = true;
    if (rule.quoteOnlyBelowMargin) quoteOnlyBelowMargin = true;
    if (rule.roundTo != null) roundTo = Number(rule.roundTo);
  }

  let price = cost * (1 + markupPercent / 100);
  const margin = ((price - cost) / price) * 100;

  if (product?.mapPrice && enforceMap) {
    const mapPrice = Number(product.mapPrice);
    if (price < mapPrice) {
      price = mapPrice;
      appliedRules.push('MAP enforcement');
    }
  }

  if (roundTo) {
    price = Math.ceil(price / roundTo) * roundTo - 0.01;
  } else {
    price = Math.round(price * 100) / 100;
  }

  const isHidden = hideBelowMargin && margin < minMargin;
  const isQuoteOnly =
    quoteOnlyBelowMargin && margin < minMargin || product?.isQuoteOnly === true;

  let salePrice: number | null = null;
  if (product?.salePrice) {
    salePrice = Number(product.salePrice);
    if (enforceMap && product.mapPrice && salePrice < Number(product.mapPrice)) {
      salePrice = Number(product.mapPrice);
    }
  }

  return { price, salePrice, isQuoteOnly, isHidden, appliedRules };
}

export async function applyPricingToProduct(productId: string): Promise<void> {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.cost) return;

  const rules = await getActivePricingRules();
  const result = calculatePriceFromCost(Number(product.cost), rules, product);

  await prisma.product.update({
    where: { id: productId },
    data: {
      price: result.price,
      salePrice: result.salePrice,
      isQuoteOnly: result.isQuoteOnly,
      isVisible: result.isHidden ? false : product.isVisible,
    },
  });
}
