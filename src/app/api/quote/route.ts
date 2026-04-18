import { NextRequest, NextResponse } from 'next/server';

import { getQuote } from '@/lib/yahoo';

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get('symbol');

  if (!symbol) {
    return NextResponse.json({ error: 'symbol is required' }, { status: 400 });
  }

  const quote = await getQuote(symbol.toUpperCase());

  if (!quote) {
    return NextResponse.json({ error: 'quote not found' }, { status: 404 });
  }

  return NextResponse.json({ quote });
}
