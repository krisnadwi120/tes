import { NextRequest, NextResponse } from 'next/server';

import { buildLiveSnapshot, readStaticSnapshot } from '@/lib/market';
import { uniqueSymbols } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const symbols = uniqueSymbols((request.nextUrl.searchParams.get('symbols') || '').split(','));

  try {
    const snapshot = await buildLiveSnapshot(symbols.length ? symbols : undefined);
    return NextResponse.json({ ...snapshot, live: true });
  } catch {
    const snapshot = await readStaticSnapshot();
    const filteredQuotes = symbols.length ? snapshot.quotes.filter((quote) => symbols.includes(quote.symbol)) : snapshot.quotes;
    const filteredRecommendations = symbols.length
      ? snapshot.recommendations.filter((item) => symbols.includes(item.symbol))
      : snapshot.recommendations;
    const filteredNews = symbols.length
      ? Object.fromEntries(Object.entries(snapshot.news).filter(([symbol]) => symbols.includes(symbol)))
      : snapshot.news;

    return NextResponse.json({
      updatedAt: snapshot.updatedAt,
      quotes: filteredQuotes,
      recommendations: filteredRecommendations,
      news: filteredNews,
      live: false,
    });
  }
}
