import prisma from '@/lib/db';
import Link from 'next/link';

export default async function CompliancePage() {
  const issues = await prisma.complianceIssue.findMany({
    where: { isResolved: false },
    include: { product: { select: { title: true, slug: true, sku: true } } },
    orderBy: [{ severity: 'asc' }, { createdAt: 'desc' }],
    take: 100,
  });

  const summary = {
    errors: issues.filter((i) => i.severity === 'ERROR').length,
    warnings: issues.filter((i) => i.severity === 'WARNING').length,
    info: issues.filter((i) => i.severity === 'INFO').length,
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Compliance Checker</h1>
        <form action="/api/admin/compliance/check" method="POST">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Run Full Check
          </button>
        </form>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">Errors</p>
          <p className="text-2xl font-bold text-red-800">{summary.errors}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-600">Warnings</p>
          <p className="text-2xl font-bold text-amber-800">{summary.warnings}</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm text-blue-600">Info</p>
          <p className="text-2xl font-bold text-blue-800">{summary.info}</p>
        </div>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Severity</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Message</th>
              <th className="px-4 py-3 text-left">Product</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue) => (
              <tr key={issue.id} className="border-b border-slate-100">
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    issue.severity === 'ERROR' ? 'bg-red-100 text-red-700' :
                    issue.severity === 'WARNING' ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {issue.severity}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{issue.type}</td>
                <td className="px-4 py-3">{issue.message}</td>
                <td className="px-4 py-3">
                  {issue.product ? (
                    <Link href={`/products/${issue.product.slug}`} className="text-blue-600 hover:underline">
                      {issue.product.sku}
                    </Link>
                  ) : (
                    <span className="text-slate-400">Site-wide</span>
                  )}
                </td>
              </tr>
            ))}
            {issues.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No compliance issues found. Run a check to scan products and site settings.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
