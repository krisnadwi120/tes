import Parser from 'rss-parser';

import type { NewsItem } from '@/lib/types';

const parser = new Parser();

function buildNewsUrl(symbol: string) {
  const query = encodeURIComponent(`${symbol} stock`);
  return `https://news.google.com/rss/search?q=${query}&hl=en-US&gl=US&ceid=US:en`;
}

export async function getNewsForSymbol(symbol: string, limit = 5): Promise<NewsItem[]> {
  try {
    const feed = await parser.parseURL(buildNewsUrl(symbol));
    return (feed.items ?? []).slice(0, limit).map((item) => ({
      title: item.title ?? 'Untitled news',
      link: item.link ?? '#',
      source: item.source?.title ?? feed.title,
      pubDate: item.pubDate,
      contentSnippet: item.contentSnippet,
    }));
  } catch {
    return [];
  }
}

export async function getBulkNews(symbols: string[], limit = 3) {
  const entries = await Promise.all(
    symbols.map(async (symbol) => [symbol, await getNewsForSymbol(symbol, limit)] as const),
  );

  return Object.fromEntries(entries);
}
