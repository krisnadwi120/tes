import type { NewsItem, Quote, Recommendation } from '@/lib/types';

function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    const match = value.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

function buildFallbackRecommendation(quote: Quote, news: NewsItem[]): Recommendation {
  const change = quote.regularMarketChangePercent ?? 0;
  const distanceToHigh = quote.fiftyTwoWeekHigh
    ? ((quote.fiftyTwoWeekHigh - quote.regularMarketPrice) / quote.fiftyTwoWeekHigh) * 100
    : 0;

  let score = 55;
  if (change > 1) score += 8;
  if (change < -2) score -= 8;
  if (distanceToHigh > 10) score += 6;
  if ((quote.marketCap ?? 0) > 200_000_000_000) score += 6;
  score = Math.max(25, Math.min(92, Math.round(score)));

  const action: Recommendation['action'] = score >= 70 ? 'BUY' : score >= 50 ? 'WATCH' : 'AVOID';

  return {
    symbol: quote.symbol,
    companyName: quote.shortName ?? quote.symbol,
    score,
    action,
    price: quote.regularMarketPrice,
    changePercent: change,
    thesis:
      action === 'BUY'
        ? 'Momentum and scale look attractive, but tetap perlu cek valuasi dan risiko sektor.'
        : action === 'WATCH'
          ? 'Saham ini menarik untuk dipantau, namun sinyalnya belum cukup kuat untuk entry agresif.'
          : 'Perlu hati-hati karena momentum atau kualitas setup saat ini belum mendukung pembelian baru.',
    reasonsToBuy: [
      `Harga terbaru ${quote.regularMarketPrice.toFixed(2)} dengan perubahan harian ${change.toFixed(2)}%.`,
      distanceToHigh > 0
        ? `Masih sekitar ${distanceToHigh.toFixed(2)}% di bawah 52-week high, memberi ruang evaluasi entry.`
        : 'Sedang berada dekat area kuat secara harga.',
      news[0]?.title ? `Headline terbaru: ${news[0].title}` : 'Tidak ada headline dominan yang merusak sentimen jangka pendek.',
    ],
    risks: [
      'Data Yahoo Finance bersifat unofficial sehingga perlu fallback jika gagal.',
      'Analisa otomatis bukan nasihat keuangan final.',
      'Sentimen berita bisa berubah sangat cepat.',
    ],
  };
}

export async function generateAiRecommendation(quote: Quote, news: NewsItem[]): Promise<Recommendation> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || 'openai/gpt-4.1-mini';

  if (!apiKey) {
    return buildFallbackRecommendation(quote, news);
  }

  const prompt = `You are a stock analysis assistant. Respond with JSON only.
Schema:
{
  "symbol": string,
  "companyName": string,
  "score": number,
  "action": "BUY" | "WATCH" | "AVOID",
  "thesis": string,
  "reasonsToBuy": string[],
  "risks": string[]
}
Use concise professional language in Indonesian. Score 0-100. Consider the quote and recent news, but do not invent facts.
Quote: ${JSON.stringify(quote)}
News: ${JSON.stringify(news.slice(0, 3))}`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        tools: [{ type: 'openrouter:web_search', parameters: { max_results: 3 } }],
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      return buildFallbackRecommendation(quote, news);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = data.choices?.[0]?.message?.content ?? '';
    const parsed = safeJsonParse<Omit<Recommendation, 'price' | 'changePercent'>>(content);

    if (!parsed) {
      return buildFallbackRecommendation(quote, news);
    }

    return {
      ...parsed,
      price: quote.regularMarketPrice,
      changePercent: quote.regularMarketChangePercent ?? 0,
      score: Math.max(0, Math.min(100, Number(parsed.score ?? 50))),
      companyName: parsed.companyName || quote.shortName || quote.symbol,
      symbol: parsed.symbol || quote.symbol,
      reasonsToBuy: Array.isArray(parsed.reasonsToBuy) ? parsed.reasonsToBuy.slice(0, 4) : [],
      risks: Array.isArray(parsed.risks) ? parsed.risks.slice(0, 4) : [],
      thesis: parsed.thesis || buildFallbackRecommendation(quote, news).thesis,
      action: parsed.action || 'WATCH',
    };
  } catch {
    return buildFallbackRecommendation(quote, news);
  }
}
