import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { generateQuoteNumber } from '@/lib/utils';
import { z } from 'zod';

const quoteSchema = z.object({
  contactName: z.string().min(1),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  companyName: z.string().optional(),
  productInterest: z.string().min(1),
  quantity: z.string().optional(),
  deliveryLocation: z.string().optional(),
  timeline: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = quoteSchema.parse(body);

    const quote = await prisma.quote.create({
      data: {
        quoteNumber: generateQuoteNumber(),
        contactName: data.contactName,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        companyName: data.companyName,
        deliveryLocation: data.deliveryLocation,
        timeline: data.timeline,
        notes: `Product: ${data.productInterest}\nQty: ${data.quantity || 1}\n${data.notes || ''}`,
        status: 'PENDING',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return NextResponse.json({ quoteNumber: quote.quoteNumber });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
