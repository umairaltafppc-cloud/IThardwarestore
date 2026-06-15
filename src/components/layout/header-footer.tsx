'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Phone,
  ChevronDown,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { cn, STORE_NAME } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const CATEGORIES = [
  { name: 'Laptops', slug: 'laptops' },
  { name: 'Desktops', slug: 'desktops' },
  { name: 'Servers', slug: 'servers' },
  { name: 'Networking', slug: 'networking' },
  { name: 'Printers', slug: 'printers' },
  { name: 'Monitors', slug: 'monitors' },
  { name: 'Storage', slug: 'storage' },
  { name: 'Components', slug: 'components' },
  { name: 'Accessories', slug: 'accessories' },
  { name: 'Software', slug: 'software' },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [catOpen, setCatOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="bg-slate-900 text-white text-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2">
          <p>Business &amp; Enterprise IT Hardware — Fast Quotes Available</p>
          <div className="hidden items-center gap-4 md:flex">
            <a href="tel:+18005550199" className="flex items-center gap-1 hover:text-blue-300">
              <Phone className="h-3 w-3" />
              1-800-555-0199
            </a>
            <Link href="/quote" className="hover:text-blue-300">
              Request Bulk Quote
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex-shrink-0">
            <span className="text-xl font-bold text-slate-900">
              Tech<span className="text-blue-600">Source</span>
            </span>
            <span className="block text-xs text-slate-500">IT Hardware Store</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden flex-1 md:flex">
            <div className="relative w-full max-w-xl">
              <Input
                type="search"
                placeholder="Search by product, SKU, UPC, brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
                aria-label="Search products"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                aria-label="Submit search"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild className="hidden md:flex">
              <Link href="/account" aria-label="Account">
                <User className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href="/cart" aria-label="Shopping cart">
                <ShoppingCart className="h-5 w-5" />
              </Link>
            </Button>
            <button
              className="md:hidden p-2"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        <nav className="mt-3 hidden items-center gap-1 md:flex" aria-label="Main navigation">
          <div className="relative">
            <button
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              onClick={() => setCatOpen(!catOpen)}
              aria-expanded={catOpen}
            >
              Categories <ChevronDown className="h-4 w-4" />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full z-50 mt-1 grid w-64 grid-cols-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/categories/${cat.slug}`}
                    className="rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                    onClick={() => setCatOpen(false)}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {['Brands', 'Business Solutions', 'About', 'Contact'].map((item) => {
            const href =
              item === 'Brands'
                ? '/brands'
                : item === 'Business Solutions'
                  ? '/quote'
                  : `/${item.toLowerCase().replace(' ', '-')}`;
            return (
              <Link
                key={item}
                href={href}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100',
                  pathname === href ? 'text-blue-600' : 'text-slate-700'
                )}
              >
                {item}
              </Link>
            );
          })}
        </nav>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <Input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
          </form>
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50"
                onClick={() => setMobileOpen(false)}
              >
                {cat.name}
              </Link>
            ))}
            <Link href="/quote" className="rounded-lg px-3 py-2 text-sm font-medium text-blue-600">
              Request Bulk Quote
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-lg font-bold text-white">{STORE_NAME}</h3>
            <p className="mt-2 text-sm">
              Professional IT hardware sourcing for businesses, schools, government agencies, and
              resellers. Distributor-backed inventory with fast quotes.
            </p>
            <div className="mt-4 space-y-1 text-sm">
              <p>123 Technology Drive, Suite 100</p>
              <p>San Jose, CA 95110</p>
              <p>
                <a href="tel:+18005550199" className="hover:text-white">
                  1-800-555-0199
                </a>
              </p>
              <p>
                <a href="mailto:support@techsource.example.com" className="hover:text-white">
                  support@techsource.example.com
                </a>
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white">Shop</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/categories/${cat.slug}`} className="hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white">Company</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link href="/quote" className="hover:text-white">Request Quote</Link></li>
              <li><Link href="/brands" className="hover:text-white">Brands</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white">Policies</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/policies/shipping" className="hover:text-white">Shipping Policy</Link></li>
              <li><Link href="/policies/returns" className="hover:text-white">Return &amp; Refund Policy</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/policies/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link href="/policies/warranty" className="hover:text-white">Warranty Policy</Link></li>
              <li><Link href="/policies/payment" className="hover:text-white">Payment Policy</Link></li>
              <li><Link href="/policies/cancellation" className="hover:text-white">Cancellation Policy</Link></li>
              <li><Link href="/policies/support" className="hover:text-white">Contact &amp; Support</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-700 pt-8 md:flex-row">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} {STORE_NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              <svg className="h-4 w-4 text-green-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              Secure Checkout
            </span>
            <span>Distributor-Backed Inventory</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
