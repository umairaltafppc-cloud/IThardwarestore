import prisma from '@/lib/db';

export default async function AdminPricingPage() {
  const rules = await prisma.pricingRule.findMany({ orderBy: { priority: 'desc' } });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Pricing Rules</h1>
      <p className="text-slate-600">Manage markup, margin, and MAP pricing rules</p>

      <div className="mt-6 space-y-4">
        {rules.map((rule) => (
          <div key={rule.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{rule.name}</h2>
              <span className={`rounded-full px-2 py-0.5 text-xs ${rule.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100'}`}>
                {rule.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <div><span className="text-slate-500">Type:</span> {rule.type}</div>
              <div><span className="text-slate-500">Markup:</span> {rule.markupPercent ? `${rule.markupPercent}%` : '—'}</div>
              <div><span className="text-slate-500">Priority:</span> {rule.priority}</div>
              <div><span className="text-slate-500">MAP:</span> {rule.enforceMap ? 'Yes' : 'No'}</div>
            </div>
          </div>
        ))}
        {rules.length === 0 && (
          <p className="text-slate-500">No pricing rules configured. Default 15% global markup applies.</p>
        )}
      </div>
    </div>
  );
}
