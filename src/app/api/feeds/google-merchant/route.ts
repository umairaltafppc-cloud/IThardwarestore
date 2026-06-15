import { NextRequest, NextResponse } from 'next/server';
import { generateXMLFeed, generateCSVFeed } from '@/lib/google-merchant/feed-generator';
import { generateValidatedFeed } from '@/lib/google-merchant/compliance';

export async function GET(request: NextRequest) {
  const format = request.nextUrl.searchParams.get('format') || 'xml';

  const { items, errors, validCount } = await generateValidatedFeed();

  if (format === 'json') {
    return NextResponse.json({
      items,
      meta: { count: validCount, errors: errors.length, generatedAt: new Date().toISOString() },
    });
  }

  if (format === 'csv') {
    const csv = generateCSVFeed(items);
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="google-merchant-feed.csv"',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  const xml = generateXMLFeed(items);
  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Content-Disposition': 'attachment; filename="google-merchant-feed.xml"',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
