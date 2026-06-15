import Link from 'next/link';
import { getBrands } from '@/lib/products';
import type { Metadata } from 'next';
import { STORE_NAME } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Brands',
  description: `Shop IT hardware by brand at ${STORE_NAME}. Dell, HP, Cisco, Lenovo, and more.`,
};

export default async function BrandsPage() {
  const brands = await getBrands();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">Shop by Brand</h1>
      <p className="mt-2 text-slate-600">
        Authorized products from leading IT hardware manufacturers
      </p>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/brands/${brand.slug}`}
            className="rounded-xl border border-slate-200 bg-white p-6 text-center transition-all hover:border-blue-300 hover:shadow-md"
          >
            <h2 className="text-lg font-semibold text-slate-900">{brand.name}</h2>
            {brand.description && (
              <p className="mt-2 text-sm text-slate-500 line-clamp-2">{brand.description}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
