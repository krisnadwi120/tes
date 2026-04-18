import { NextRequest, NextResponse } from 'next/server';

import { generateAiRecommendation } from '@/lib/ai';
import { getNewsForSymbol } from '@/lib/news';
import { getQuote } from '@/lib/yahoo';

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get('symbol');

  if (!symbol) {
    return NextResponse.json({ error: 'symbol is required' }, { status: 400 });
  }

  const normalizedSymbol = symbol.toUpperCase();
  const quote = await getQuote(normalizedSymbol);

  if (!quote) {
    return NextResponse.json({ error: 'quote not found' }, { status: 404 });
  }

  const news = await getNewsForSymbol(normalizedSymbol, 4);
  const recommendation = await generateAiRecommendation(quote, news);

  return NextResponse.json({ symbol: normalizedSymbol, recommendation, news });
}
