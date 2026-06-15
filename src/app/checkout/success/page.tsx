import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Order Confirmed</h1>
      <p className="mt-4 text-slate-600">
        Thank you for your purchase. You will receive an order confirmation email shortly.
      </p>
      <Button className="mt-8" asChild>
        <Link href="/">Continue Shopping</Link>
      </Button>
    </div>
  );
}
