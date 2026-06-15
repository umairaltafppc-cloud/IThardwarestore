import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import Stripe from 'stripe';

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('cart_session')?.value;

  if (!sessionId) {
    return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
  }

  const cart = await prisma.cart.findFirst({
    where: { sessionId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
  }

  const settings = await prisma.storeSettings.findFirst();
  const lineItems = cart.items.map((item) => ({
    price_data: {
      currency: 'usd',
      product_data: {
        name: item.product.title,
        description: `SKU: ${item.product.sku}`,
      },
      unit_amount: Math.round(
        Number(item.product.salePrice || item.product.price) * 100
      ),
    },
    quantity: item.quantity,
  }));

  if (!stripe) {
    return NextResponse.json({
      url: '/checkout?demo=true',
      message: 'Stripe not configured. Set STRIPE_SECRET_KEY in environment.',
    });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: lineItems,
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`,
    shipping_options: [
      {
        shipping_rate_data: {
          type: 'fixed_amount',
          fixed_amount: {
            amount: Math.round(Number(settings?.defaultShippingCost ?? 9.99) * 100),
            currency: 'usd',
          },
          display_name: 'Standard Shipping',
        },
      },
    ],
  });

  return NextResponse.json({ url: session.url });
}
