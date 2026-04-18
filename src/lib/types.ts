export type Holding = {
  id: string;
  symbol: string;
  shares: number;
  averageCost: number;
};

export type Quote = {
  symbol: string;
  shortName?: string;
  currency?: string;
  exchange?: string;
  regularMarketPrice: number;
  regularMarketChange?: number;
  regularMarketChangePercent?: number;
  marketState?: string;
  regularMarketTime?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  marketCap?: number;
};

export type PortfolioRow = Holding & {
  currentPrice: number;
  marketValue: number;
  costBasis: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
};

export type NewsItem = {
  title: string;
  link: string;
  source?: string;
  pubDate?: string;
  contentSnippet?: string;
};

export type Recommendation = {
  symbol: string;
  companyName: string;
  score: number;
  thesis: string;
  risks: string[];
  reasonsToBuy: string[];
  action: 'BUY' | 'WATCH' | 'AVOID';
  price?: number;
  changePercent?: number;
};

export type AppSettings = {
  refreshInterval: number;
  openRouterModel: string;
  trackedSymbols: string[];
};

export type MarketSnapshot = {
  updatedAt: string;
  quotes: Quote[];
  recommendations: Recommendation[];
  news: Record<string, NewsItem[]>;
};
