'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData.entries())),
    });
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
      <p className="mt-2 text-slate-600">We&apos;re here to help with your IT hardware needs.</p>

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <div className="space-y-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">TechSource IT Hardware</h2>
            <div className="mt-4 space-y-3 text-slate-600">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
                123 Technology Drive, Suite 100<br />
                San Jose, CA 95110, United States
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-blue-600" />
                <a href="tel:+18005550199" className="hover:text-blue-600">1-800-555-0199</a>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-blue-600" />
                <a href="mailto:support@techsource.example.com" className="hover:text-blue-600">
                  support@techsource.example.com
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-blue-600" />
                Monday–Friday, 8:00 AM – 6:00 PM PT
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="font-semibold text-slate-900">Support Response Time</h3>
            <p className="mt-2 text-sm text-slate-600">
              General inquiries: within 1 business day. Order issues: within 4 business hours.
            </p>
          </div>

          <div className="h-48 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400">
            <MapPin className="h-8 w-8" />
            <span className="ml-2">Map placeholder — San Jose, CA</span>
          </div>
        </div>

        <div>
          {submitted ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-8 text-center">
              <h2 className="text-lg font-semibold text-green-800">Message Sent</h2>
              <p className="mt-2 text-green-700">We&apos;ll respond within 1 business day.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" required />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input id="email" name="email" type="email" required />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" type="tel" />
              </div>
              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Input id="subject" name="subject" required />
              </div>
              <div>
                <Label htmlFor="message">Message *</Label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                />
              </div>
              <Button type="submit">Send Message</Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
