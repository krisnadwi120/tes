import { NextRequest, NextResponse } from 'next/server';

import { getNewsForSymbol } from '@/lib/news';

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get('symbol');

  if (!symbol) {
    return NextResponse.json({ error: 'symbol is required' }, { status: 400 });
  }

  const news = await getNewsForSymbol(symbol.toUpperCase(), 6);
  return NextResponse.json({ symbol: symbol.toUpperCase(), news });
}
