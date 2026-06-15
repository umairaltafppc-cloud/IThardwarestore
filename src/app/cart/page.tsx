import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  robots: { index: false },
};

async function getCart() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('cart_session')?.value;

  if (!sessionId) return null;

  return prisma.cart.findFirst({
    where: { sessionId },
    include: {
      items: {
        include: {
          product: {
            include: { brand: true, images: { take: 1 } },
          },
        },
      },
    },
  });
}

export default async function CartPage() {
  const cart = await getCart();
  const settings = await prisma.storeSettings.findFirst();
  const taxRate = Number(settings?.taxRate ?? 0);
  const shippingCost = Number(settings?.defaultShippingCost ?? 9.99);
  const freeShippingThreshold = settings?.freeShippingThreshold
    ? Number(settings.freeShippingThreshold)
    : 500;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Your Cart is Empty</h1>
        <p className="mt-4 text-slate-600">Browse our catalog to find IT hardware for your needs.</p>
        <Button className="mt-8" asChild>
          <Link href="/categories/laptops">Shop Laptops</Link>
        </Button>
      </div>
    );
  }

  const subtotal = cart.items.reduce(
    (sum, item) =>
      sum +
      Number(item.product.salePrice || item.product.price) * item.quantity,
    0
  );
  const shipping = subtotal >= freeShippingThreshold ? 0 : shippingCost;
  const tax = subtotal * taxRate;
  const total = subtotal + shipping + tax;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const price = Number(item.product.salePrice || item.product.price);
            return (
              <div
                key={item.id}
                className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-50">
                  {item.product.images[0] && (
                    <Image
                      src={item.product.images[0].url}
                      alt={item.product.title}
                      fill
                      className="object-contain p-1"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="font-medium text-slate-900 hover:text-blue-600"
                  >
                    {item.product.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {item.product.brand.name} · SKU: {item.product.sku}
                  </p>
                  <p className="mt-1 font-semibold">{formatPrice(price)}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <form action="/api/cart/update" method="POST" className="flex items-center gap-2">
                    <input type="hidden" name="itemId" value={item.id} />
                    <Input
                      name="quantity"
                      type="number"
                      min="1"
                      defaultValue={item.quantity}
                      className="w-16 text-center"
                    />
                    <Button type="submit" variant="outline" size="sm">Update</Button>
                  </form>
                  <form action="/api/cart/remove" method="POST">
                    <input type="hidden" name="itemId" value={item.id} />
                    <button type="submit" className="text-red-500 hover:text-red-700" aria-label="Remove item">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 h-fit">
          <h2 className="font-semibold text-slate-900">Order Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Shipping estimate</dt>
              <dd className="font-medium">
                {shipping === 0 ? 'FREE' : formatPrice(shipping)}
              </dd>
            </div>
            {tax > 0 && (
              <div className="flex justify-between">
                <dt className="text-slate-600">Tax estimate</dt>
                <dd className="font-medium">{formatPrice(tax)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
              <dt className="font-semibold text-slate-900">Total</dt>
              <dd className="font-bold text-slate-900">{formatPrice(total)}</dd>
            </div>
          </dl>

          <form action="/api/cart/discount" method="POST" className="mt-4 flex gap-2">
            <Input name="code" placeholder="Discount code" className="flex-1" />
            <Button type="submit" variant="outline" size="sm">Apply</Button>
          </form>

          <p className="mt-4 text-xs text-slate-500">
            No hidden fees. Shipping and tax calculated before payment.
          </p>

          <Button className="mt-6 w-full" size="lg" asChild>
            <Link href="/checkout">Proceed to Checkout</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
