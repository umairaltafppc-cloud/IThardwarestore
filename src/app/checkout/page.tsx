'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handlePayment = async () => {
    const res = await fetch('/api/checkout', { method: 'POST' });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Secure Checkout</h1>

      <div className="mt-4 flex gap-2 text-sm">
        {['Shipping', 'Payment', 'Review'].map((s, i) => (
          <span
            key={s}
            className={`rounded-full px-3 py-1 ${
              step === i + 1 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {i + 1}. {s}
          </span>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {step === 1 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold text-slate-900">Shipping Address</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><Label>First Name</Label><Input required /></div>
                <div><Label>Last Name</Label><Input required /></div>
                <div className="sm:col-span-2"><Label>Company</Label><Input /></div>
                <div className="sm:col-span-2"><Label>Street Address</Label><Input required /></div>
                <div><Label>City</Label><Input required /></div>
                <div><Label>State</Label><Input required /></div>
                <div><Label>ZIP Code</Label><Input required /></div>
                <div><Label>Phone</Label><Input type="tel" /></div>
              </div>
              <Button className="mt-6" onClick={() => setStep(2)}>Continue to Payment</Button>
            </section>
          )}

          {step === 2 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold text-slate-900">Payment Method</h2>
              <p className="mt-2 text-sm text-slate-600">
                Pay securely with credit or debit card via Stripe. Your payment information is
                encrypted and never stored on our servers.
              </p>
              <div className="mt-4 space-y-3">
                <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 cursor-pointer hover:border-blue-300">
                  <input type="radio" name="payment" defaultChecked className="text-blue-600" />
                  <span className="font-medium">Credit / Debit Card</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 cursor-pointer hover:border-blue-300">
                  <input type="radio" name="payment" className="text-blue-600" />
                  <span className="font-medium">Purchase Order (Business accounts)</span>
                </label>
              </div>
              <div className="mt-6 flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={() => setStep(3)}>Review Order</Button>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold text-slate-900">Order Review</h2>
              <p className="mt-2 text-sm text-slate-600">
                Please review your order details. The total shown includes all charges — no hidden fees.
              </p>

              <div className="mt-4 flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1"
                />
                <label htmlFor="terms" className="text-sm text-slate-600">
                  I agree to the{' '}
                  <Link href="/policies/terms" className="text-blue-600 hover:underline" target="_blank">
                    Terms &amp; Conditions
                  </Link>
                  ,{' '}
                  <Link href="/policies/privacy" className="text-blue-600 hover:underline" target="_blank">
                    Privacy Policy
                  </Link>
                  , and{' '}
                  <Link href="/policies/returns" className="text-blue-600 hover:underline" target="_blank">
                    Return Policy
                  </Link>
                  .
                </label>
              </div>

              <div className="mt-6 flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                <Button onClick={handlePayment} disabled={!termsAccepted}>
                  Place Order &amp; Pay
                </Button>
              </div>
            </section>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 h-fit">
          <h2 className="font-semibold text-slate-900">Order Total</h2>
          <p className="mt-2 text-sm text-slate-600">
            Final total calculated at payment. Includes shipping and applicable tax.
          </p>
          <p className="mt-4 text-xs text-slate-500">
            🔒 Secure SSL encrypted checkout
          </p>
        </div>
      </div>
    </div>
  );
}
