import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const itemId = formData.get('itemId') as string;
  const quantity = parseInt(formData.get('quantity') as string, 10);

  if (!itemId || quantity < 1) {
    return NextResponse.redirect(new URL('/cart', request.url));
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  return NextResponse.redirect(new URL('/cart', request.url));
}
