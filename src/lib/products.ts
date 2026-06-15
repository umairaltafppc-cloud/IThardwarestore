import prisma from '@/lib/db';
import { cacheGet, cacheSet } from '@/lib/redis';
import type { Prisma } from '@prisma/client';

const productInclude = {
  brand: true,
  category: true,
  images: { orderBy: { sortOrder: 'asc' as const } },
  specifications: { orderBy: { sortOrder: 'asc' as const } },
};

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

export async function getFeaturedProducts(limit = 8) {
  const cacheKey = `products:featured:${limit}`;
  const cached = await cacheGet<ProductWithRelations[]>(cacheKey);
  if (cached) return cached;

  const products = await prisma.product.findMany({
    where: { isActive: true, isVisible: true, isFeatured: true },
    include: productInclude,
    take: limit,
    orderBy: { popularityScore: 'desc' },
  });

  await cacheSet(cacheKey, products, 300);
  return products;
}

export async function getBestSellers(limit = 8) {
  const products = await prisma.product.findMany({
    where: { isActive: true, isVisible: true, isBestSeller: true },
    include: productInclude,
    take: limit,
    orderBy: { popularityScore: 'desc' },
  });
  return products;
}

export async function getNewArrivals(limit = 8) {
  const products = await prisma.product.findMany({
    where: { isActive: true, isVisible: true, isNewArrival: true },
    include: productInclude,
    take: limit,
    orderBy: { createdAt: 'desc' },
  });
  return products;
}

export async function getCategories() {
  const cacheKey = 'categories:active';
  const cached = await cacheGet<Awaited<ReturnType<typeof prisma.category.findMany>>>(cacheKey);
  if (cached) return cached;

  const categories = await prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: 'asc' },
    include: { children: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } },
  });

  await cacheSet(cacheKey, categories, 600);
  return categories;
}

export async function getBrands(limit?: number) {
  return prisma.brand.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    take: limit,
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
}

export interface ProductFilters {
  categorySlug?: string;
  brandSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  stockStatus?: string;
  condition?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function getProducts(filters: ProductFilters = {}) {
  const {
    categorySlug,
    brandSlug,
    minPrice,
    maxPrice,
    stockStatus,
    condition,
    search,
    sort = 'popularity',
    page = 1,
    limit = 24,
  } = filters;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    isVisible: true,
  };

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }
  if (brandSlug) {
    where.brand = { slug: brandSlug };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }
  if (stockStatus) {
    where.stockStatus = stockStatus as Prisma.EnumStockStatusFilter;
  }
  if (condition) {
    where.condition = condition as Prisma.EnumProductConditionFilter;
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
      { upc: { contains: search } },
      { gtin: { contains: search } },
      { manufacturerPartNumber: { contains: search, mode: 'insensitive' } },
      { brand: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === 'price-asc'
      ? { price: 'asc' }
      : sort === 'price-desc'
        ? { price: 'desc' }
        : sort === 'newest'
          ? { createdAt: 'desc' }
          : sort === 'availability'
            ? { stockQuantity: 'desc' }
            : { popularityScore: 'desc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { products, total, page, totalPages: Math.ceil(total / limit) };
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string,
  limit = 4
) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      isVisible: true,
      categoryId,
      id: { not: productId },
    },
    include: productInclude,
    take: limit,
    orderBy: { popularityScore: 'desc' },
  });
}

export async function getStoreSettings() {
  return prisma.storeSettings.findFirst();
}
