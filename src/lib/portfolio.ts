import type { Holding, PortfolioRow, Quote } from '@/lib/types';

export function formatCurrency(value: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function buildPortfolioRows(holdings: Holding[], quotes: Quote[]): PortfolioRow[] {
  const quoteMap = new Map(quotes.map((quote) => [quote.symbol.toUpperCase(), quote]));

  return holdings.map((holding) => {
    const currentPrice = quoteMap.get(holding.symbol.toUpperCase())?.regularMarketPrice ?? 0;
    const marketValue = currentPrice * holding.shares;
    const costBasis = holding.averageCost * holding.shares;
    const unrealizedPnL = marketValue - costBasis;
    const unrealizedPnLPercent = costBasis === 0 ? 0 : (unrealizedPnL / costBasis) * 100;

    return {
      ...holding,
      currentPrice,
      marketValue,
      costBasis,
      unrealizedPnL,
      unrealizedPnLPercent,
    };
  });
}

export function getPortfolioSummary(rows: PortfolioRow[]) {
  const marketValue = rows.reduce((sum, row) => sum + row.marketValue, 0);
  const costBasis = rows.reduce((sum, row) => sum + row.costBasis, 0);
  const unrealizedPnL = marketValue - costBasis;
  const unrealizedPnLPercent = costBasis === 0 ? 0 : (unrealizedPnL / costBasis) * 100;

  return { marketValue, costBasis, unrealizedPnL, unrealizedPnLPercent };
}
