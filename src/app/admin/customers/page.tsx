import prisma from '@/lib/db';

export default async function AdminCustomersPage() {
  const customers = await prisma.customer.findMany({
    include: { user: true, businessAccount: true, _count: { select: { orders: true } } },
    take: 50,
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Account Type</th>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Orders</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <td className="px-4 py-3">{c.user.email}</td>
                <td className="px-4 py-3">{c.user.firstName} {c.user.lastName}</td>
                <td className="px-4 py-3">{c.accountType}</td>
                <td className="px-4 py-3">{c.businessAccount?.companyName || c.companyName || '—'}</td>
                <td className="px-4 py-3">{c._count.orders}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No customers yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
