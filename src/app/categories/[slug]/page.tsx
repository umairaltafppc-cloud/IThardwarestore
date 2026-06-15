import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '@/components/product/product-card';
import { getProducts, getCategories } from '@/lib/products';
import { STORE_NAME } from '@/lib/utils';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: 'Category Not Found' };

  return {
    title: category.seoTitle || `${category.name} | ${STORE_NAME}`,
    description:
      category.seoDescription ||
      `Shop ${category.name.toLowerCase()} at ${STORE_NAME}. Business and enterprise IT hardware with fast shipping and quotes.`,
    alternates: { canonical: `/categories/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const page = parseInt(sp.page || '1', 10);
  const { products, total, totalPages } = await getProducts({
    categorySlug: slug,
    brandSlug: sp.brand,
    minPrice: sp.minPrice ? parseFloat(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? parseFloat(sp.maxPrice) : undefined,
    stockStatus: sp.stock,
    condition: sp.condition,
    sort: sp.sort,
    page,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">{category.name}</span>
      </nav>

      <h1 className="text-3xl font-bold text-slate-900">{category.name}</h1>
      {category.seoCopy && (
        <p className="mt-2 max-w-3xl text-slate-600">{category.seoCopy}</p>
      )}
      {category.description && !category.seoCopy && (
        <p className="mt-2 max-w-3xl text-slate-600">{category.description}</p>
      )}

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        {/* Filters sidebar */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <form className="space-y-6 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <label className="text-sm font-semibold text-slate-900">Sort By</label>
              <select
                name="sort"
                defaultValue={sp.sort || 'popularity'}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="popularity">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
                <option value="availability">Availability</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-900">Availability</label>
              <select
                name="stock"
                defaultValue={sp.stock || ''}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="BACKORDER">Backorder</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-900">Condition</label>
              <select
                name="condition"
                defaultValue={sp.condition || ''}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All</option>
                <option value="NEW">New</option>
                <option value="REFURBISHED">Refurbished</option>
                <option value="OPEN_BOX">Open Box</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          <p className="mb-4 text-sm text-slate-500">{total} products found</p>
          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-12 text-center">
              <p className="text-slate-600">No products found in this category.</p>
              <Link href="/quote" className="mt-4 inline-block text-blue-600 hover:underline">
                Request a quote for custom sourcing
              </Link>
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-8 flex justify-center gap-2" aria-label="Pagination">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/categories/${slug}?page=${p}`}
                  className={`rounded-lg px-3 py-1 text-sm ${
                    p === page
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
