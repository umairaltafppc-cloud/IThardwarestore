import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { syncDistributor } from '@/lib/distributors/sync';
import { requireAdmin } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const slug = (formData.get('distributorSlug') as string) || 'mock';

  const distributor = await prisma.distributor.findUnique({ where: { slug } });
  if (!distributor) {
    return NextResponse.json({ error: 'Distributor not found' }, { status: 404 });
  }

  const result = await syncDistributor(distributor.id, 'admin-manual');

  return NextResponse.redirect(
    new URL(`/admin/distributors?synced=${result.productsImported}`, request.url)
  );
}
