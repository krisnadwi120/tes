import type { AppSettings, Holding } from '@/lib/types';

export const DEFAULT_SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN', 'META', 'TSLA'];

export const DEFAULT_HOLDINGS: Holding[] = [
  { id: 'demo-aapl', symbol: 'AAPL', shares: 10, averageCost: 180 },
  { id: 'demo-msft', symbol: 'MSFT', shares: 5, averageCost: 390 },
];

export const DEFAULT_SETTINGS: AppSettings = {
  refreshInterval: 60000,
  openRouterModel: 'openai/gpt-4.1-mini',
  trackedSymbols: DEFAULT_SYMBOLS,
};

export const STORAGE_KEYS = {
  holdings: 'stockwise-holdings',
  watchlist: 'stockwise-watchlist',
  settings: 'stockwise-settings',
};
