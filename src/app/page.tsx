import Link from 'next/link';
import Image from 'next/image';
import {
  Shield,
  Truck,
  Headphones,
  Building2,
  ArrowRight,
  Server,
  Laptop,
  Network,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product/product-card';
import {
  getFeaturedProducts,
  getBestSellers,
  getNewArrivals,
  getCategories,
  getBrands,
} from '@/lib/products';

export const revalidate = 300;

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  laptops: <Laptop className="h-8 w-8" />,
  servers: <Server className="h-8 w-8" />,
  networking: <Network className="h-8 w-8" />,
};

export default async function HomePage() {
  const [featured, bestSellers, newArrivals, categories, brands] = await Promise.all([
    getFeaturedProducts(4),
    getBestSellers(4),
    getNewArrivals(4),
    getCategories(),
    getBrands(8),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:py-28">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
              Professional IT Hardware for Business &amp; Enterprise
            </h1>
            <p className="mt-4 text-lg text-slate-300">
              Source laptops, servers, networking, and enterprise technology from trusted
              distributors. Fast quotes for companies, schools, agencies, and resellers.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/categories/laptops">
                  Shop Products <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" asChild>
                <Link href="/quote">Request Bulk Quote</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-b border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 md:grid-cols-4">
          {[
            { icon: Shield, label: 'Secure Checkout', desc: 'SSL encrypted payments' },
            { icon: Truck, label: 'Fast Shipping', desc: 'Distributor-backed fulfillment' },
            { icon: Headphones, label: 'Business Support', desc: 'Dedicated sales team' },
            { icon: Building2, label: 'B2B Ready', desc: 'Quotes, PO & net terms' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{label}</p>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold text-slate-900">Shop by Category</h2>
          <p className="mt-1 text-slate-600">Find the right IT hardware for your organization</p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group flex flex-col items-center rounded-xl border border-slate-200 bg-white p-6 text-center transition-all hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600">
                  {CATEGORY_ICONS[cat.slug] || <Server className="h-8 w-8" />}
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{cat.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured brands */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold text-slate-900">Featured Brands</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="flex h-20 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-center text-sm font-semibold text-slate-700 transition-all hover:border-blue-300 hover:shadow-sm"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best sellers */}
      {bestSellers.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Best Sellers</h2>
              <Link href="/categories/laptops" className="text-sm font-medium text-blue-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="text-2xl font-bold text-slate-900">New Arrivals</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Business solutions CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="rounded-2xl bg-slate-900 p-8 text-white lg:p-12">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold lg:text-3xl">Business &amp; Enterprise Solutions</h2>
              <p className="mt-4 text-slate-300">
                Need bulk pricing, custom configurations, or government/education procurement?
                Our team provides fast quotes with distributor-backed availability.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-slate-300">
                <li>• Volume pricing for 10+ units</li>
                <li>• Purchase order and net terms for qualified accounts</li>
                <li>• Dedicated sales representative</li>
                <li>• Tax-exempt purchasing support</li>
              </ul>
              <Button size="lg" className="mt-8" asChild>
                <Link href="/quote">Get a Business Quote</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured products fallback */}
      {featured.length > 0 && bestSellers.length === 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
