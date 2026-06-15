import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/db';
import { ProductCard } from '@/components/product/product-card';
import { getProducts } from '@/lib/products';
import { STORE_NAME } from '@/lib/utils';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = await prisma.brand.findUnique({ where: { slug } });
  if (!brand) return { title: 'Brand Not Found' };
  return {
    title: brand.seoTitle || `${brand.name} Products`,
    description: brand.seoDescription || `Shop ${brand.name} IT hardware at ${STORE_NAME}`,
  };
}

export default async function BrandPage({ params }: PageProps) {
  const { slug } = await params;
  const brand = await prisma.brand.findUnique({ where: { slug } });
  if (!brand) notFound();

  const { products, total } = await getProducts({ brandSlug: slug });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/brands" className="hover:text-blue-600">Brands</Link>
        <span className="mx-2">/</span>
        <span>{brand.name}</span>
      </nav>
      <h1 className="text-3xl font-bold text-slate-900">{brand.name}</h1>
      {brand.description && <p className="mt-2 text-slate-600">{brand.description}</p>}
      <p className="mt-4 text-sm text-slate-500">{total} products</p>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
