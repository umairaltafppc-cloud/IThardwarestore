'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function QuotePage() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get('product') || '';
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Quote Request Received</h1>
        <p className="mt-4 text-slate-600">
          Thank you for your inquiry. Our sales team will respond within 1 business day.
        </p>
        <Button className="mt-8" asChild>
          <Link href="/">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">Request a Quote</h1>
      <p className="mt-2 text-slate-600">
        For B2B, bulk, government, school, and enterprise orders. Our team provides fast,
        distributor-backed pricing.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="contactName">Full Name *</Label>
            <Input id="contactName" name="contactName" required />
          </div>
          <div>
            <Label htmlFor="companyName">Company / Organization</Label>
            <Input id="companyName" name="companyName" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="contactEmail">Email *</Label>
            <Input id="contactEmail" name="contactEmail" type="email" required />
          </div>
          <div>
            <Label htmlFor="contactPhone">Phone</Label>
            <Input id="contactPhone" name="contactPhone" type="tel" />
          </div>
        </div>
        <div>
          <Label htmlFor="productInterest">Product Interest *</Label>
          <Input
            id="productInterest"
            name="productInterest"
            defaultValue={productSlug}
            placeholder="Product name, SKU, or description"
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" name="quantity" type="number" min="1" defaultValue="1" />
          </div>
          <div>
            <Label htmlFor="deliveryLocation">Delivery Location</Label>
            <Input id="deliveryLocation" name="deliveryLocation" placeholder="City, State" />
          </div>
        </div>
        <div>
          <Label htmlFor="timeline">Timeline</Label>
          <Input id="timeline" name="timeline" placeholder="e.g., Within 2 weeks" />
        </div>
        <div>
          <Label htmlFor="notes">Additional Notes</Label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            placeholder="Configuration requirements, budget, special instructions..."
          />
        </div>
        <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
          {loading ? 'Submitting...' : 'Submit Quote Request'}
        </Button>
      </form>
    </div>
  );
}
