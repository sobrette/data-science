import type { ReactNode } from 'react';
import { Card } from '../components/ui';

export function WidgetShell({ title, description, controls, children, explain }: { title: string; description?: ReactNode; controls?: ReactNode; children: ReactNode; explain?: ReactNode }) {
  return (
    <Card className="not-prose my-6 overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-3 dark:border-slate-800">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400">Interactive</div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {controls && <div className="flex flex-wrap items-end gap-4 border-b border-slate-100 bg-slate-50/60 px-5 py-3 text-sm dark:border-slate-800 dark:bg-slate-800/30">{controls}</div>}
      <div className="p-5">{children}</div>
      {explain && <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/30 dark:text-slate-400">{explain}</div>}
    </Card>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, format }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  return (
    <label className="flex min-w-[140px] flex-col gap-1">
      <span className="flex justify-between gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
        {label} <span className="font-mono tabular-nums text-brand-600 dark:text-brand-400">{format ? format(value) : value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-brand-600" aria-label={label} />
    </label>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Metric({ label, value, tone }: { label: string; value: ReactNode; tone?: 'good' | 'bad' }) {
  return (
    <div className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className={`font-mono text-sm font-semibold tabular-nums ${tone === 'good' ? 'text-emerald-600' : tone === 'bad' ? 'text-rose-600' : ''}`}>{value}</div>
    </div>
  );
}

export const fmt = (v: number, d = 3) => (Number.isFinite(v) ? v.toFixed(d) : '—');
