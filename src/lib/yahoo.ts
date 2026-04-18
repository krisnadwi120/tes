import yahooFinance from 'yahoo-finance2';

import type { Quote } from '@/lib/types';

function toQuoteShape(raw: Record<string, unknown>): Quote {
  return {
    symbol: String(raw.symbol ?? ''),
    shortName: typeof raw.shortName === 'string' ? raw.shortName : undefined,
    currency: typeof raw.currency === 'string' ? raw.currency : 'USD',
    exchange: typeof raw.fullExchangeName === 'string' ? raw.fullExchangeName : undefined,
    regularMarketPrice: Number(raw.regularMarketPrice ?? 0),
    regularMarketChange: Number(raw.regularMarketChange ?? 0),
    regularMarketChangePercent: Number(raw.regularMarketChangePercent ?? 0),
    marketState: typeof raw.marketState === 'string' ? raw.marketState : undefined,
    regularMarketTime: typeof raw.regularMarketTime === 'number' ? raw.regularMarketTime : undefined,
    fiftyTwoWeekHigh: Number(raw.fiftyTwoWeekHigh ?? 0),
    fiftyTwoWeekLow: Number(raw.fiftyTwoWeekLow ?? 0),
    marketCap: Number(raw.marketCap ?? 0),
  };
}

export async function getQuote(symbol: string): Promise<Quote | null> {
  try {
    const quote = await yahooFinance.quote(symbol);
    return toQuoteShape(quote as unknown as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function getQuotes(symbols: string[]): Promise<Quote[]> {
  const results = await Promise.all(symbols.map((symbol) => getQuote(symbol)));
  return results.filter((quote): quote is Quote => Boolean(quote));
}
