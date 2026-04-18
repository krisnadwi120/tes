import { NextRequest, NextResponse } from 'next/server';

import { buildLiveSnapshot, readStaticSnapshot } from '@/lib/market';
import { uniqueSymbols } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const symbols = uniqueSymbols((request.nextUrl.searchParams.get('symbols') || '').split(','));

  try {
    const snapshot = await buildLiveSnapshot(symbols.length ? symbols : undefined);
    return NextResponse.json({ recommendations: snapshot.recommendations, updatedAt: snapshot.updatedAt, live: true });
  } catch {
    const snapshot = await readStaticSnapshot();
    const filtered = symbols.length
      ? snapshot.recommendations.filter((item) => symbols.includes(item.symbol))
      : snapshot.recommendations;
    return NextResponse.json({ recommendations: filtered, updatedAt: snapshot.updatedAt, live: false });
  }
}
