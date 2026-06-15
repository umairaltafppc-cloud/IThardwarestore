import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { POLICY_CONTENT } from '@/lib/policies/content';
import { STORE_NAME } from '@/lib/utils';

const SLUG_TO_TYPE: Record<string, keyof typeof POLICY_CONTENT> = {
  shipping: 'SHIPPING',
  returns: 'RETURN_REFUND',
  privacy: 'PRIVACY',
  terms: 'TERMS',
  warranty: 'WARRANTY',
  payment: 'PAYMENT',
  cancellation: 'CANCELLATION',
  support: 'CONTACT_SUPPORT',
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const type = SLUG_TO_TYPE[slug];
  if (!type) return { title: 'Policy Not Found' };
  const policy = POLICY_CONTENT[type];
  return {
    title: policy.title,
    description: `${policy.title} for ${STORE_NAME}`,
    alternates: { canonical: `/policies/${slug}` },
  };
}

export async function generateStaticParams() {
  return Object.keys(SLUG_TO_TYPE).map((slug) => ({ slug }));
}

export const dynamic = 'force-dynamic';

export default async function PolicyPage({ params }: PageProps) {
  const { slug } = await params;
  const type = SLUG_TO_TYPE[slug];
  if (!type) notFound();

  const dbPolicy = await prisma.policyPage.findUnique({ where: { type } });
  const fallback = POLICY_CONTENT[type];
  const title = dbPolicy?.title || fallback.title;
  const content = dbPolicy?.content || fallback.content;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
      <div className="prose mt-8 max-w-none">
        {content.split('\n').map((line, i) => {
          if (line.startsWith('## ')) {
            return <h2 key={i}>{line.replace('## ', '')}</h2>;
          }
          if (line.startsWith('### ')) {
            return <h3 key={i}>{line.replace('### ', '')}</h3>;
          }
          if (line.startsWith('- ')) {
            return <li key={i}>{line.replace('- ', '')}</li>;
          }
          if (line.trim() === '') return <br key={i} />;
          return <p key={i}>{line}</p>;
        })}
      </div>
    </div>
  );
}
