import type { Metadata } from 'next';
import { ProductCard } from '@/components/product/product-card';
import { getProducts } from '@/lib/products';

interface PageProps {
  searchParams: Promise<{ q?: string; sort?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `Search: ${q}` : 'Search Products',
    robots: { index: false },
  };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const query = sp.q || '';
  const page = parseInt(sp.page || '1', 10);

  const { products, total, totalPages } = query
    ? await getProducts({ search: query, sort: sp.sort, page })
    : { products: [], total: 0, totalPages: 0 };

  const popularSearches = [
    'Dell Latitude',
    'HP workstation',
    'Cisco switch',
    '4K monitor',
    'PowerEdge server',
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">
        {query ? `Search results for "${query}"` : 'Search Products'}
      </h1>

      {!query && (
        <div className="mt-6">
          <p className="text-sm text-slate-600">Popular searches:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {popularSearches.map((term) => (
              <a
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-slate-200 px-3 py-1 text-sm hover:border-blue-300 hover:text-blue-600"
              >
                {term}
              </a>
            ))}
          </div>
        </div>
      )}

      {query && (
        <>
          <p className="mt-2 text-sm text-slate-500">{total} results found</p>
          {products.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-slate-600">
              No products found. Try a different search term or{' '}
              <a href="/quote" className="text-blue-600 hover:underline">request a quote</a>.
            </p>
          )}

          {totalPages > 1 && (
            <nav className="mt-8 flex justify-center gap-2">
              {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`/search?q=${encodeURIComponent(query)}&page=${p}`}
                  className={`rounded-lg px-3 py-1 text-sm ${
                    p === page ? 'bg-blue-600 text-white' : 'border border-slate-200'
                  }`}
                >
                  {p}
                </a>
              ))}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
