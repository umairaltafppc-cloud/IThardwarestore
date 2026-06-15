import prisma from '@/lib/db';
import {
  Package,
  ShoppingBag,
  AlertTriangle,
  RefreshCw,
  Globe,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboard() {
  const [
    productCount,
    orderCount,
    pendingOrders,
    complianceErrors,
    distributors,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.complianceIssue.count({ where: { isResolved: false, severity: 'ERROR' } }),
    prisma.distributor.findMany({ include: { syncLogs: { take: 1, orderBy: { startedAt: 'desc' } } } }),
    prisma.order.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { customer: { include: { user: true } } } }),
    prisma.product.findMany({
      where: { stockStatus: 'LOW_STOCK', isActive: true },
      take: 5,
      include: { brand: true },
    }),
  ]);

  const feed = await prisma.googleMerchantFeed.findFirst({ where: { isActive: true } });

  const stats = [
    { label: 'Active Products', value: productCount, icon: Package, href: '/admin/products' },
    { label: 'Total Orders', value: orderCount, icon: ShoppingBag, href: '/admin/orders' },
    { label: 'Pending Orders', value: pendingOrders, icon: TrendingUp, href: '/admin/orders?status=PENDING' },
    { label: 'Compliance Errors', value: complianceErrors, icon: AlertTriangle, href: '/admin/compliance' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <p className="text-slate-600">Overview of your IT hardware store</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="rounded-xl border border-slate-200 bg-white p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-3xl font-bold text-slate-900">{value}</p>
              </div>
              <Icon className="h-8 w-8 text-blue-600" />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Distributor sync status */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Distributor Sync</h2>
            <Link href="/admin/distributors" className="text-sm text-blue-600 hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {distributors.map((d) => (
              <div key={d.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">{d.name}</span>
                  {d.testMode && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">Test</span>
                  )}
                </div>
                <span className="text-slate-500">
                  {d.lastSyncAt
                    ? new Date(d.lastSyncAt).toLocaleDateString()
                    : 'Never synced'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Feed status */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Google Merchant Feed</h2>
            <Link href="/admin/google-merchant" className="text-sm text-blue-600 hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Products in feed</span>
              <span className="font-medium">{feed?.productCount ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Feed errors</span>
              <span className={`font-medium ${(feed?.errorCount ?? 0) > 0 ? 'text-red-600' : ''}`}>
                {feed?.errorCount ?? 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Last generated</span>
              <span className="font-medium">
                {feed?.lastGenerated
                  ? new Date(feed.lastGenerated).toLocaleString()
                  : 'Never'}
              </span>
            </div>
          </div>
        </div>

        {/* Low stock */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">Low Stock Alerts</h2>
          <div className="mt-4 space-y-2">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map((p) => (
                <div key={p.id} className="flex justify-between text-sm">
                  <span className="truncate">{p.title}</span>
                  <span className="text-amber-600 font-medium">{p.stockQuantity} left</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No low stock alerts</p>
            )}
          </div>
        </div>

        {/* Recent orders */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">Recent Orders</h2>
          <div className="mt-4 space-y-2">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex justify-between text-sm">
                <Link href={`/admin/orders/${order.id}`} className="text-blue-600 hover:underline">
                  {order.orderNumber}
                </Link>
                <span className="text-slate-500">{order.status}</span>
              </div>
            ))}
            {recentOrders.length === 0 && (
              <p className="text-sm text-slate-500">No orders yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
