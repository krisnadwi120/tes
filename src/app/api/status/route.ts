import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    environment: {
      openRouterApiKey: Boolean(process.env.OPENROUTER_API_KEY),
      openRouterModel: process.env.OPENROUTER_MODEL || 'openai/gpt-4.1-mini',
    },
    notes: {
      userStorage: 'Portfolio, watchlist, dan settings disimpan sebagai JSON di localStorage browser.',
      marketStorage: 'Snapshot market bersama dibaca dari file JSON dan bisa di-refresh via script atau GitHub Actions.',
    },
  });
}
