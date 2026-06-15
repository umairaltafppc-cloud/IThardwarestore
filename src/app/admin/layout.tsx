import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tag,
  RefreshCw,
  DollarSign,
  Warehouse,
  ShoppingBag,
  FileText,
  Users,
  Globe,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/brands', label: 'Brands', icon: Tag },
  { href: '/admin/distributors', label: 'Distributor Sync', icon: RefreshCw },
  { href: '/admin/pricing', label: 'Pricing Rules', icon: DollarSign },
  { href: '/admin/inventory', label: 'Inventory', icon: Warehouse },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/quotes', label: 'Quotes', icon: FileText },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/google-merchant', label: 'Google Merchant', icon: Globe },
  { href: '/admin/compliance', label: 'Compliance', icon: ShieldAlert },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || !['ADMIN', 'MANAGER', 'SALES_REP'].includes(session.role)) {
    redirect('/login');
  }

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-100">
      <aside className="w-64 flex-shrink-0 border-r border-slate-200 bg-slate-900 text-white">
        <div className="p-4 border-b border-slate-700">
          <Link href="/admin" className="text-lg font-bold">
            Tech<span className="text-blue-400">Source</span> Admin
          </Link>
          <p className="text-xs text-slate-400 mt-1">{session.email}</p>
        </div>
        <nav className="p-2 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 border-t border-slate-700 p-4">
          <Link href="/" className="text-sm text-slate-400 hover:text-white">
            ← Back to Store
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
