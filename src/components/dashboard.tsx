'use client';

import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BellRing, BrainCircuit, ChartCandlestick, Download, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';

import { DEFAULT_HOLDINGS, DEFAULT_SETTINGS, DEFAULT_SYMBOLS } from '@/lib/constants';
import { buildPortfolioRows, formatCurrency, formatPercent, getPortfolioSummary } from '@/lib/portfolio';
import { loadHoldings, loadSettings, loadWatchlist, saveHoldings, saveSettings, saveWatchlist } from '@/lib/storage';
import type { AppSettings, Holding, MarketSnapshot } from '@/lib/types';
import { uniqueSymbols } from '@/lib/utils';
import { Card, Pill, SectionTitle } from '@/components/ui';

type StatusPayload = {
  environment?: {
    openRouterApiKey?: boolean;
    openRouterModel?: string;
  };
  notes?: {
    userStorage?: string;
    marketStorage?: string;
  };
};

const EMPTY_SNAPSHOT: MarketSnapshot & { live?: boolean } = {
  updatedAt: new Date(0).toISOString(),
  quotes: [],
  recommendations: [],
  news: {},
  live: false,
};

export function Dashboard() {
  const [holdings, setHoldings] = useState<Holding[]>(DEFAULT_HOLDINGS);
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_SYMBOLS);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [status, setStatus] = useState<StatusPayload>({});
  const [snapshot, setSnapshot] = useState<typeof EMPTY_SNAPSHOT>(EMPTY_SNAPSHOT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [holdingForm, setHoldingForm] = useState({ symbol: '', shares: '', averageCost: '' });
  const [watchForm, setWatchForm] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHoldings(loadHoldings());
      setWatchlist(loadWatchlist());
      setSettings(loadSettings());
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveHoldings(holdings);
  }, [hydrated, holdings]);

  useEffect(() => {
    if (!hydrated) return;
    saveWatchlist(watchlist);
  }, [hydrated, watchlist]);

  useEffect(() => {
    if (!hydrated) return;
    saveSettings(settings);
  }, [hydrated, settings]);

  const trackedSymbols = useMemo(
    () => uniqueSymbols([...watchlist, ...holdings.map((item) => item.symbol), ...settings.trackedSymbols]),
    [holdings, settings.trackedSymbols, watchlist],
  );

  const refreshMarket = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [statusResponse, marketResponse] = await Promise.all([
        fetch('/api/status', { cache: 'no-store' }),
        fetch(`/api/market?symbols=${trackedSymbols.join(',')}`, { cache: 'no-store' }),
      ]);

      const statusData = (await statusResponse.json()) as StatusPayload;
      const marketData = (await marketResponse.json()) as typeof EMPTY_SNAPSHOT;

      setStatus(statusData);
      setSnapshot(marketData);
    } catch {
      setError('Gagal mengambil data market. Silakan coba refresh lagi.');
    } finally {
      setLoading(false);
    }
  }, [trackedSymbols]);

  useEffect(() => {
    if (!hydrated) return;

    const runRefresh = () => {
      void refreshMarket();
    };

    runRefresh();
    const interval = window.setInterval(runRefresh, settings.refreshInterval);
    return () => window.clearInterval(interval);
  }, [hydrated, refreshMarket, settings.refreshInterval]);

  const portfolioRows = useMemo(() => buildPortfolioRows(holdings, snapshot.quotes), [holdings, snapshot.quotes]);
  const summary = useMemo(() => getPortfolioSummary(portfolioRows), [portfolioRows]);

  function addHolding() {
    if (!holdingForm.symbol || !holdingForm.shares || !holdingForm.averageCost) return;

    const next: Holding = {
      id: `${holdingForm.symbol.toUpperCase()}-${Date.now()}`,
      symbol: holdingForm.symbol.toUpperCase(),
      shares: Number(holdingForm.shares),
      averageCost: Number(holdingForm.averageCost),
    };

    setHoldings((current) => [...current, next]);
    setHoldingForm({ symbol: '', shares: '', averageCost: '' });
  }

  function addWatchSymbol() {
    if (!watchForm) return;
    setWatchlist((current) => uniqueSymbols([...current, watchForm]));
    setWatchForm('');
  }

  function downloadPortfolioJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      holdings,
      watchlist,
      settings,
      snapshot,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'stockwise-export.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_28%),linear-gradient(180deg,#020617_0%,#0f172a_45%,#111827_100%)] text-slate-100">
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <Card className="overflow-hidden p-0">
            <div className="border-b border-white/10 bg-white/5 px-6 py-5">
              <Pill tone="positive">Vercel ready • Next.js • JSON storage</Pill>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">StockWise AI</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                Web app untuk rekomendasi saham, monitoring portfolio, hitung unrealized P&L, update harga, update berita harian, dan endpoint siap dihubungkan ke model AI Anda via OpenRouter.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={refreshMarket} className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300">
                  <RefreshCw className="h-4 w-4" /> Refresh market
                </button>
                <button onClick={downloadPortfolioJson} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
                  <Download className="h-4 w-4" /> Export JSON
                </button>
              </div>
            </div>
            <div className="grid gap-4 p-6 md:grid-cols-3">
              <StatCard label="Nilai portfolio" value={formatCurrency(summary.marketValue)} helper="Mark-to-market dari holding Anda" icon={<ChartCandlestick className="h-5 w-5" />} />
              <StatCard label="Unrealized P&L" value={formatCurrency(summary.unrealizedPnL)} helper={formatPercent(summary.unrealizedPnLPercent)} tone={summary.unrealizedPnL >= 0 ? 'positive' : 'negative'} icon={<BrainCircuit className="h-5 w-5" />} />
              <StatCard label="Market feed" value={snapshot.live ? 'Live' : 'Static JSON'} helper={new Date(snapshot.updatedAt).toLocaleString('id-ID')} icon={<BellRing className="h-5 w-5" />} />
            </div>
          </Card>

          <Card>
            <SectionTitle eyebrow="Integrasi" title="Status environment" description="API key AI bisa Anda isi sendiri setelah project ini masuk GitHub atau Vercel." />
            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
                <span>OpenRouter API key</span>
                <Pill tone={status.environment?.openRouterApiKey ? 'positive' : 'warning'}>
                  {status.environment?.openRouterApiKey ? 'Configured' : 'Belum diisi'}
                </Pill>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
                <span>Model analisa</span>
                <span className="font-medium text-white">{status.environment?.openRouterModel ?? 'openai/gpt-4.1-mini'}</span>
              </div>
              <div className="rounded-2xl border border-emerald-400/15 bg-emerald-500/10 p-4 text-emerald-100">
                <div className="mb-2 flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4" /> JSON-only strategy</div>
                <p>{status.notes?.userStorage}</p>
                <p className="mt-2">{status.notes?.marketStorage}</p>
              </div>
              {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-3 text-rose-200">{error}</p> : null}
            </div>
          </Card>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <SectionTitle eyebrow="Portfolio" title="Monitoring saham & P&L" description="Tambahkan saham yang Anda miliki. Data disimpan sebagai JSON di browser pengguna." />
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
              <input value={holdingForm.symbol} onChange={(e) => setHoldingForm((s) => ({ ...s, symbol: e.target.value }))} placeholder="Symbol" className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none ring-0 placeholder:text-slate-500" />
              <input value={holdingForm.shares} onChange={(e) => setHoldingForm((s) => ({ ...s, shares: e.target.value }))} placeholder="Jumlah lot/share" type="number" className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none placeholder:text-slate-500" />
              <input value={holdingForm.averageCost} onChange={(e) => setHoldingForm((s) => ({ ...s, averageCost: e.target.value }))} placeholder="Average buy" type="number" className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none placeholder:text-slate-500" />
              <button onClick={addHolding} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-200"><Plus className="h-4 w-4" /> Tambah</button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Symbol</th>
                    <th className="px-3 py-3">Shares</th>
                    <th className="px-3 py-3">Avg Cost</th>
                    <th className="px-3 py-3">Harga sekarang</th>
                    <th className="px-3 py-3">Market value</th>
                    <th className="px-3 py-3">P&L</th>
                    <th className="px-3 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioRows.map((row) => (
                    <tr key={row.id} className="border-t border-white/10">
                      <td className="px-3 py-3 font-semibold text-white">{row.symbol}</td>
                      <td className="px-3 py-3">{row.shares}</td>
                      <td className="px-3 py-3">{formatCurrency(row.averageCost)}</td>
                      <td className="px-3 py-3">{formatCurrency(row.currentPrice)}</td>
                      <td className="px-3 py-3">{formatCurrency(row.marketValue)}</td>
                      <td className={`px-3 py-3 font-semibold ${row.unrealizedPnL >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {formatCurrency(row.unrealizedPnL)} <span className="text-xs">({formatPercent(row.unrealizedPnLPercent)})</span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button onClick={() => setHoldings((current) => current.filter((item) => item.id !== row.id))} className="rounded-full border border-white/10 p-2 text-slate-300 hover:bg-white/10">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <SectionTitle eyebrow="Watchlist" title="Saham pantauan" description="Watchlist dipakai untuk fetch quote, berita, dan rekomendasi otomatis." />
            <div className="flex gap-3">
              <input value={watchForm} onChange={(e) => setWatchForm(e.target.value)} placeholder="Tambah symbol" className="flex-1 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none placeholder:text-slate-500" />
              <button onClick={addWatchSymbol} className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300"><Plus className="h-4 w-4" /> Tambah</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {watchlist.map((symbol) => (
                <button key={symbol} onClick={() => setWatchlist((current) => current.filter((item) => item !== symbol))} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10">
                  {symbol} <Trash2 className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-300">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">Auto refresh</label>
              <select value={settings.refreshInterval} onChange={(e) => setSettings((current) => ({ ...current, refreshInterval: Number(e.target.value) }))} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none">
                <option value={30000}>30 detik</option>
                <option value={60000}>60 detik</option>
                <option value={300000}>5 menit</option>
              </select>
            </div>
          </Card>
        </section>

        <section>
          <SectionTitle eyebrow="Market board" title="Harga saham terbaru" description="Feed diambil dari endpoint market. Jika live fetch gagal, aplikasi fallback ke file JSON snapshot." />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {snapshot.quotes.map((quote) => (
              <Card key={quote.symbol}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-white">{quote.symbol}</p>
                    <p className="text-xs text-slate-400">{quote.shortName}</p>
                  </div>
                  <Pill tone={(quote.regularMarketChangePercent ?? 0) >= 0 ? 'positive' : 'negative'}>
                    {formatPercent(quote.regularMarketChangePercent ?? 0)}
                  </Pill>
                </div>
                <p className="mt-5 text-3xl font-semibold text-white">{formatCurrency(quote.regularMarketPrice, quote.currency)}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-3">
                    <p className="text-xs text-slate-400">52W High</p>
                    <p className="mt-1 font-medium text-white">{formatCurrency(quote.fiftyTwoWeekHigh ?? 0, quote.currency)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-3">
                    <p className="text-xs text-slate-400">52W Low</p>
                    <p className="mt-1 font-medium text-white">{formatCurrency(quote.fiftyTwoWeekLow ?? 0, quote.currency)}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <Card>
            <SectionTitle eyebrow="AI recommendation" title="Saham yang layak dibeli" description="Endpoint ini dirancang agar nanti bisa memakai model AI Anda dari OpenRouter untuk alasan beli, risiko, dan thesis." />
            <div className="space-y-4">
              {snapshot.recommendations.map((item) => (
                <div key={item.symbol} className="rounded-3xl border border-white/10 bg-black/10 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-white">{item.symbol}</h3>
                        <Pill tone={item.action === 'BUY' ? 'positive' : item.action === 'WATCH' ? 'warning' : 'negative'}>{item.action}</Pill>
                      </div>
                      <p className="mt-1 text-sm text-slate-400">{item.companyName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Score</p>
                      <p className="text-3xl font-semibold text-white">{item.score}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-300">{item.thesis}</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-300">Kenapa menarik</p>
                      <ul className="space-y-2 text-sm text-slate-300">
                        {item.reasonsToBuy.map((reason) => <li key={reason}>• {reason}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">Risiko</p>
                      <ul className="space-y-2 text-sm text-slate-300">
                        {item.risks.map((risk) => <li key={risk}>• {risk}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle eyebrow="Berita" title="News monitor harian" description="Untuk mode produksi JSON-only, berita bisa di-refresh harian via GitHub Actions lalu di-commit ke repository." />
            <div className="space-y-5">
              {Object.entries(snapshot.news).map(([symbol, items]) => (
                <div key={symbol} className="rounded-3xl border border-white/10 bg-black/10 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">{symbol}</h3>
                    <Pill>{items.length} berita</Pill>
                  </div>
                  <div className="space-y-4">
                    {items.map((item) => (
                      <a key={`${symbol}-${item.link}`} href={item.link} target="_blank" rel="noreferrer" className="block rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
                        <p className="font-medium text-white">{item.title}</p>
                        <p className="mt-2 text-xs text-slate-400">{item.source} • {item.pubDate ? new Date(item.pubDate).toLocaleString('id-ID') : 'Unknown date'}</p>
                        {item.contentSnippet ? <p className="mt-2 text-sm text-slate-300">{item.contentSnippet}</p> : null}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {loading ? <p className="text-center text-sm text-slate-400">Memuat data market...</p> : null}
      </main>
    </div>
  );
}

function StatCard({ label, value, helper, icon, tone = 'neutral' }: { label: string; value: string; helper: string; icon: ReactNode; tone?: 'positive' | 'negative' | 'neutral' }) {
  const toneClass = tone === 'positive' ? 'text-emerald-300' : tone === 'negative' ? 'text-rose-300' : 'text-cyan-300';

  return (
    <div className="rounded-3xl border border-white/10 bg-black/10 p-5">
      <div className="flex items-center justify-between text-slate-400">
        <p className="text-sm">{label}</p>
        <div className={toneClass}>{icon}</div>
      </div>
      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
      <p className={`mt-2 text-sm ${toneClass}`}>{helper}</p>
    </div>
  );
}
