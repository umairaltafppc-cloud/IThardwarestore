import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">My Account</h1>
      <p className="mt-4 text-slate-600">
        Customer account features including order history, saved addresses, wishlist, and business
        account management are available after registration.
      </p>
      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href="/login">Sign In</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/quote">Request Business Account</Link>
        </Button>
      </div>
    </div>
  );
}
