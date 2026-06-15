import prisma from '@/lib/db';

export default async function AdminDistributorsPage() {
  const distributors = await prisma.distributor.findMany({
    include: {
      credentials: true,
      syncLogs: { take: 5, orderBy: { startedAt: 'desc' } },
      _count: { select: { products: true } },
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Distributor Sync</h1>
        <form action="/api/admin/distributors/sync" method="POST">
          <input type="hidden" name="distributorSlug" value="mock" />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Run Mock Sync
          </button>
        </form>
      </div>

      <div className="mt-6 space-y-4">
        {distributors.map((d) => (
          <div key={d.id} className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{d.name}</h2>
                <p className="text-sm text-slate-500">
                  Adapter: {d.adapterType} · {d._count.products} distributor products
                </p>
              </div>
              <div className="flex items-center gap-2">
                {d.testMode && (
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-700">Test Mode</span>
                )}
                <span className={`rounded-full px-2 py-1 text-xs ${
                  d.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {d.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <div>
                <p className="text-slate-500">Last Sync</p>
                <p className="font-medium">
                  {d.lastSyncAt ? new Date(d.lastSyncAt).toLocaleString() : 'Never'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Schedule</p>
                <p className="font-medium">{d.syncSchedule}</p>
              </div>
              <div>
                <p className="text-slate-500">Credentials</p>
                <p className="font-medium">{d.credentials ? 'Configured' : 'Not configured'}</p>
              </div>
              <div>
                <p className="text-slate-500">Currency</p>
                <p className="font-medium">{d.currency}</p>
              </div>
            </div>

            {d.syncLogs.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-slate-700">Recent Sync Logs</h3>
                <div className="mt-2 space-y-1">
                  {d.syncLogs.map((log) => (
                    <div key={log.id} className="flex justify-between text-xs text-slate-500">
                      <span>{new Date(log.startedAt).toLocaleString()}</span>
                      <span className={
                        log.status === 'COMPLETED' ? 'text-green-600' :
                        log.status === 'FAILED' ? 'text-red-600' : 'text-amber-600'
                      }>
                        {log.status} — +{log.productsImported} / ↑{log.productsUpdated} / ✗{log.productsErrored}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
