import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { generateValidatedFeed } from '@/lib/google-merchant/compliance';
import { requireAdmin } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { items, errors, validCount, excludedCount } = await generateValidatedFeed();

  let feed = await prisma.googleMerchantFeed.findFirst({ where: { isActive: true } });
  if (!feed) {
    feed = await prisma.googleMerchantFeed.create({
      data: {
        name: 'Primary Feed',
        format: 'XML',
        isActive: true,
        feedUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/feeds/google-merchant`,
      },
    });
  }

  await prisma.googleMerchantFeed.update({
    where: { id: feed.id },
    data: {
      lastGenerated: new Date(),
      lastValidated: new Date(),
      productCount: validCount,
      errorCount: errors.length,
      warningCount: 0,
      validationReport: JSON.parse(
        JSON.stringify({ validCount, excludedCount, errors: errors.slice(0, 50) })
      ),
    },
  });

  return NextResponse.redirect(
    new URL(`/admin/google-merchant?generated=${validCount}`, request.url)
  );
}
