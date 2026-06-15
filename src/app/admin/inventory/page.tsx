import prisma from '@/lib/db';

export default async function AdminInventoryPage() {
  const rules = await prisma.inventoryRule.findMany();
  const distributorStock = await prisma.distributorProduct.findMany({
    where: { isMatched: true },
    include: { distributor: true, product: { select: { title: true, sku: true } } },
    take: 20,
    orderBy: { stockQuantity: 'asc' },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Inventory</h1>

      {rules[0] && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Active Inventory Rules</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><dt className="text-slate-500">Low Stock Threshold</dt><dd className="font-medium">{rules[0].lowStockThreshold}</dd></div>
            <div><dt className="text-slate-500">Hide Out of Stock</dt><dd className="font-medium">{rules[0].hideOutOfStock ? 'Yes' : 'No'}</dd></div>
            <div><dt className="text-slate-500">Allow Backorder</dt><dd className="font-medium">{rules[0].allowBackorder ? 'Yes' : 'No'}</dd></div>
            <div><dt className="text-slate-500">Recheck at Checkout</dt><dd className="font-medium">{rules[0].recheckAtCheckout ? 'Yes' : 'No'}</dd></div>
          </dl>
        </div>
      )}

      <h2 className="mt-8 font-semibold text-slate-900">Stock by Distributor</h2>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Distributor</th>
              <th className="px-4 py-3 text-left">SKU</th>
              <th className="px-4 py-3 text-left">Stock</th>
            </tr>
          </thead>
          <tbody>
            {distributorStock.map((dp) => (
              <tr key={dp.id} className="border-b border-slate-100">
                <td className="px-4 py-3">{dp.product?.title?.slice(0, 40) || dp.productTitle.slice(0, 40)}</td>
                <td className="px-4 py-3">{dp.distributor.name}</td>
                <td className="px-4 py-3 font-mono text-xs">{dp.distributorSku}</td>
                <td className="px-4 py-3">{dp.stockQuantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
