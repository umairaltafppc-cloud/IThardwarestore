import prisma from '@/lib/db';

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Brands</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <div key={brand.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">{brand.name}</h2>
            <p className="text-sm text-slate-500">{brand._count.products} products</p>
            <p className="text-xs text-slate-400 mt-1">{brand.slug}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
