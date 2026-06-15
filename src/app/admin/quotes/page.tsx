import prisma from '@/lib/db';
import { formatPrice } from '@/lib/utils';

export default async function AdminQuotesPage() {
  const quotes = await prisma.quote.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { items: true },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Quote Requests</h1>
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Quote #</th>
              <th className="px-4 py-3 text-left">Contact</th>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((quote) => (
              <tr key={quote.id} className="border-b border-slate-100">
                <td className="px-4 py-3 font-medium">{quote.quoteNumber}</td>
                <td className="px-4 py-3">{quote.contactName}<br /><span className="text-slate-500">{quote.contactEmail}</span></td>
                <td className="px-4 py-3">{quote.companyName || '—'}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">{quote.status}</span>
                </td>
                <td className="px-4 py-3">{formatPrice(quote.total)}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(quote.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {quotes.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No quotes yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
