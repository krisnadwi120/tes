import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { DEFAULT_SYMBOLS } from '@/lib/constants';
import { generateAiRecommendation } from '@/lib/ai';
import { getBulkNews } from '@/lib/news';
import type { MarketSnapshot } from '@/lib/types';
import { getQuotes } from '@/lib/yahoo';

export async function readStaticSnapshot(): Promise<MarketSnapshot> {
  const filePath = path.join(process.cwd(), 'data', 'market-snapshot.json');
  const raw = await readFile(filePath, 'utf8');
  return JSON.parse(raw) as MarketSnapshot;
}

export async function buildLiveSnapshot(symbols = DEFAULT_SYMBOLS): Promise<MarketSnapshot> {
  const quotes = await getQuotes(symbols);
  const news = await getBulkNews(symbols, 3);
  const recommendations = await Promise.all(
    quotes.map((quote) => generateAiRecommendation(quote, news[quote.symbol] ?? [])),
  );

  return {
    updatedAt: new Date().toISOString(),
    quotes,
    recommendations: recommendations.sort((a, b) => b.score - a.score),
    news,
  };
}
