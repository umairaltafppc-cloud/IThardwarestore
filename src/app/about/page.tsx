import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { STORE_NAME } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'About Us',
  description: `Learn about ${STORE_NAME} — your trusted partner for business and enterprise IT hardware sourcing.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">About {STORE_NAME}</h1>

      <div className="prose mt-8 max-w-none">
        <h2>Our Story</h2>
        <p>
          {STORE_NAME} was founded with a simple mission: make enterprise-grade IT hardware
          accessible to businesses of all sizes. We understand that sourcing reliable technology
          shouldn&apos;t be complicated — whether you&apos;re equipping a startup, upgrading a school
          district, or deploying infrastructure for a government agency.
        </p>

        <h2>IT Hardware Sourcing Expertise</h2>
        <p>
          Our team brings decades of combined experience in IT distribution, system integration,
          and enterprise procurement. We specialize in laptops, desktops, servers, networking
          equipment, storage solutions, and peripherals from leading manufacturers including Dell,
          HP, Lenovo, Cisco, and more.
        </p>

        <h2>Business &amp; Enterprise Focus</h2>
        <p>
          While we serve individual customers, our core strength is B2B and enterprise sales. We
          offer volume pricing, purchase order processing, net terms for qualified accounts, and
          dedicated sales support. Our quote turnaround is typically within one business day.
        </p>

        <h2>Our Distributor Network</h2>
        <p>
          We partner with authorized technology distributors including Ingram Micro, TD SYNNEX,
          Ma Labs, and D&amp;H Distributing. This means real-time inventory, competitive pricing,
          and manufacturer-authorized products with full warranty support. Our multi-distributor
          approach ensures we can source the best available stock and pricing for every order.
        </p>

        <h2>Why Choose Us</h2>
        <ul>
          <li>Authorized distributor-backed inventory — no gray market products</li>
          <li>Transparent pricing with no hidden fees</li>
          <li>Fast quotes for bulk and enterprise orders</li>
          <li>Knowledgeable sales and support team</li>
          <li>Clear shipping, return, and warranty policies</li>
          <li>Secure checkout with major credit cards</li>
        </ul>
      </div>

      <div className="mt-12 flex gap-4">
        <Button asChild>
          <Link href="/quote">Request a Quote</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/contact">Contact Us</Link>
        </Button>
      </div>
    </div>
  );
}
