import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('rounded-3xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/10', className)}>{children}</div>;
}

export function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold text-white">{title}</h2>
      {description ? <p className="mt-2 max-w-3xl text-sm text-slate-300">{description}</p> : null}
    </div>
  );
}

export function Pill({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'positive' | 'negative' | 'neutral' | 'warning' }) {
  const classes = {
    positive: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20',
    negative: 'bg-rose-500/15 text-rose-300 border-rose-400/20',
    neutral: 'bg-slate-500/15 text-slate-200 border-white/10',
    warning: 'bg-amber-500/15 text-amber-300 border-amber-400/20',
  };

  return <span className={cn('inline-flex rounded-full border px-3 py-1 text-xs font-medium', classes[tone])}>{children}</span>;
}
