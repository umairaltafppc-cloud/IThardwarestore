import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';
import prisma from '@/lib/db';
import { checkStockAtCheckout } from '@/lib/inventory/engine';

async function getOrCreateCart() {
  const cookieStore = await cookies();
  let sessionId = cookieStore.get('cart_session')?.value;

  if (!sessionId) {
    sessionId = uuidv4();
  }

  let cart = await prisma.cart.findFirst({ where: { sessionId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { sessionId } });
  }

  return { cart, sessionId };
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const productId = formData.get('productId') as string;
  const quantity = parseInt(formData.get('quantity') as string || '1', 10);

  if (!productId) {
    return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
  }

  const stockCheck = await checkStockAtCheckout(productId, quantity);
  if (!stockCheck.available) {
    return NextResponse.json({ error: stockCheck.message }, { status: 400 });
  }

  const { cart, sessionId } = await getOrCreateCart();

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    create: { cartId: cart.id, productId, quantity },
    update: { quantity: { increment: quantity } },
  });

  const response = NextResponse.redirect(new URL('/cart', request.url));
  response.cookies.set('cart_session', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  });

  return response;
}
