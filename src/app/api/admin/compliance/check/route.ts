import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { runFullComplianceCheck } from '@/lib/google-merchant/compliance';
import { requireAdmin } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await runFullComplianceCheck();

  return NextResponse.redirect(
    new URL(
      `/admin/compliance?errors=${result.summary.errors}&warnings=${result.summary.warnings}`,
      request.url
    )
  );
}
