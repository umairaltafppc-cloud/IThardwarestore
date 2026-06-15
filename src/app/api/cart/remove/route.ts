import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const itemId = formData.get('itemId') as string;

  if (itemId) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  }

  return NextResponse.redirect(new URL('/cart', request.url));
}
