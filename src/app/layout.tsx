import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'StockWise AI',
  description: 'Stock recommendation and portfolio monitoring web app with JSON storage, Yahoo Finance quotes, and OpenRouter-ready AI analysis.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
