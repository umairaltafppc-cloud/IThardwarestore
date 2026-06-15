import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, FileText, Shield, Truck, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product/product-card';
import { getProductBySlug, getRelatedProducts } from '@/lib/products';
import {
  formatPrice,
  getStockStatusColor,
  getStockStatusLabel,
  STORE_NAME,
} from '@/lib/utils';
import {
  generateProductSchema,
  generateBreadcrumbSchema,
} from '@/lib/seo/structured-data';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.metaTitle || product.title,
    description: product.metaDescription || product.shortDescription || product.description.slice(0, 160),
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title: product.title,
      description: product.shortDescription || undefined,
      images: product.images[0] ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.isActive) notFound();

  const related = await getRelatedProducts(product.id, product.categoryId);
  const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
  const effectivePrice = product.salePrice ? Number(product.salePrice) : Number(product.price);

  const productSchema = generateProductSchema(product);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: product.category.name, url: `/categories/${product.category.slug}` },
    { name: product.title, url: `/products/${product.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <span className="mx-2">/</span>
          <Link href={`/categories/${product.category.slug}`} className="hover:text-blue-600">
            {product.category.name}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-900 line-clamp-1">{product.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Images */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {primaryImage ? (
                <Image
                  src={primaryImage.url}
                  alt={primaryImage.altText || product.title}
                  fill
                  className="object-contain p-8"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">
                  No image available
                </div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="mt-4 flex gap-2 overflow-x-auto">
                {product.images.map((img) => (
                  <div
                    key={img.id}
                    className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200"
                  >
                    <Image
                      src={img.url}
                      alt={img.altText || product.title}
                      fill
                      className="object-contain p-1"
                      sizes="80px"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div>
            <p className="text-sm font-medium text-blue-600">{product.brand.name}</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 lg:text-3xl">{product.title}</h1>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div><dt className="text-slate-500">SKU</dt><dd className="font-medium">{product.sku}</dd></div>
              {product.modelNumber && (
                <div><dt className="text-slate-500">Model</dt><dd className="font-medium">{product.modelNumber}</dd></div>
              )}
              {product.manufacturerPartNumber && (
                <div><dt className="text-slate-500">MPN</dt><dd className="font-medium">{product.manufacturerPartNumber}</dd></div>
              )}
              {product.upc && (
                <div><dt className="text-slate-500">UPC</dt><dd className="font-medium">{product.upc}</dd></div>
              )}
              {product.gtin && (
                <div><dt className="text-slate-500">GTIN</dt><dd className="font-medium">{product.gtin}</dd></div>
              )}
              <div><dt className="text-slate-500">Condition</dt><dd className="font-medium capitalize">{product.condition.toLowerCase().replace('_', ' ')}</dd></div>
            </dl>

            <div className="mt-6">
              {product.isQuoteOnly ? (
                <p className="text-2xl font-bold text-slate-900">Contact for Pricing</p>
              ) : (
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-slate-900">{formatPrice(effectivePrice)}</span>
                  {product.salePrice && (
                    <span className="text-lg text-slate-400 line-through">{formatPrice(product.price)}</span>
                  )}
                </div>
              )}
              <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-medium ${getStockStatusColor(product.stockStatus)}`}>
                {getStockStatusLabel(product.stockStatus)}
              </span>
              {product.shippingEstimateDays && (
                <p className="mt-2 text-sm text-slate-600">
                  <Truck className="mr-1 inline h-4 w-4" />
                  Estimated shipping: {product.shippingEstimateDays} business days
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {product.isQuoteOnly ? (
                <Button size="lg" asChild>
                  <Link href={`/quote?product=${product.slug}`}>
                    <FileText className="h-5 w-5" /> Request Quote
                  </Link>
                </Button>
              ) : product.stockStatus !== 'OUT_OF_STOCK' ? (
                <form action={`/api/cart`} method="POST">
                  <input type="hidden" name="productId" value={product.id} />
                  <input type="hidden" name="quantity" value="1" />
                  <Button size="lg" type="submit">
                    <ShoppingCart className="h-5 w-5" /> Add to Cart
                  </Button>
                </form>
              ) : (
                <Button size="lg" disabled>Out of Stock</Button>
              )}
              <Button size="lg" variant="outline" asChild>
                <Link href={`/quote?product=${product.slug}`}>
                  <FileText className="h-5 w-5" /> Bulk Quote
                </Link>
              </Button>
            </div>

            {/* Trust signals */}
            <div className="mt-6 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              {product.warranty && (
                <p className="flex items-center gap-2 text-slate-700">
                  <Shield className="h-4 w-4 text-blue-600" /> Warranty: {product.warranty}
                </p>
              )}
              <p className="flex items-center gap-2 text-slate-700">
                <RotateCcw className="h-4 w-4 text-blue-600" />
                {product.returnEligible ? 'Eligible for return within 30 days' : 'Non-returnable item'}
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Truck className="h-4 w-4 text-blue-600" /> Ships from authorized distributor
              </p>
            </div>

            {product.shortDescription && (
              <p className="mt-6 text-slate-600">{product.shortDescription}</p>
            )}
          </div>
        </div>

        {/* Description & Specs */}
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Description</h2>
            <div className="prose mt-4 max-w-none text-slate-600">
              <p>{product.description}</p>
            </div>
            {product.compatibilityNotes && (
              <div className="mt-6">
                <h3 className="font-semibold text-slate-900">Compatibility Notes</h3>
                <p className="mt-2 text-sm text-slate-600">{product.compatibilityNotes}</p>
              </div>
            )}
          </div>

          {product.specifications.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-slate-900">Technical Specifications</h2>
              <table className="mt-4 w-full text-sm">
                <tbody>
                  {product.specifications.map((spec) => (
                    <tr key={spec.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4 font-medium text-slate-700">{spec.name}</td>
                      <td className="py-2 text-slate-600">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
