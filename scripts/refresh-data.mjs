import fs from 'node:fs/promises';
import path from 'node:path';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const symbols = (process.env.DEFAULT_SYMBOLS || 'AAPL,MSFT,NVDA,GOOGL,AMZN,META,TSLA')
  .split(',')
  .map((item) => item.trim().toUpperCase())
  .filter(Boolean)
  .join(',');

const response = await fetch(`${BASE_URL}/api/market?symbols=${symbols}`, { cache: 'no-store' });
if (!response.ok) {
  throw new Error(`Failed to refresh market snapshot: ${response.status}`);
}

const snapshot = await response.json();
const outputPath = path.join(process.cwd(), 'data', 'market-snapshot.json');
await fs.writeFile(outputPath, JSON.stringify(snapshot, null, 2));
console.log(`Updated ${outputPath}`);
