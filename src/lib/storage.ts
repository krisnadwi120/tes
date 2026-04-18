'use client';

import { DEFAULT_HOLDINGS, DEFAULT_SETTINGS, DEFAULT_SYMBOLS, STORAGE_KEYS } from '@/lib/constants';
import type { AppSettings, Holding } from '@/lib/types';

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function loadHoldings() {
  return safeParse<Holding[]>(typeof window === 'undefined' ? null : localStorage.getItem(STORAGE_KEYS.holdings), DEFAULT_HOLDINGS);
}

export function saveHoldings(holdings: Holding[]) {
  localStorage.setItem(STORAGE_KEYS.holdings, JSON.stringify(holdings));
}

export function loadWatchlist() {
  return safeParse<string[]>(typeof window === 'undefined' ? null : localStorage.getItem(STORAGE_KEYS.watchlist), DEFAULT_SYMBOLS);
}

export function saveWatchlist(symbols: string[]) {
  localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(symbols));
}

export function loadSettings() {
  return safeParse<AppSettings>(typeof window === 'undefined' ? null : localStorage.getItem(STORAGE_KEYS.settings), DEFAULT_SETTINGS);
}

export function saveSettings(settings: AppSettings) {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}
