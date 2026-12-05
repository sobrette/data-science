import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { WidgetShell } from './Shell';
import { Button } from '../components/ui';

type Row = { name: string; dept: string; city: string; salary: number; years: number };
const DF: Row[] = [
  { name: 'Ava', dept: 'Sales', city: 'Leeds', salary: 42000, years: 2 },
  { name: 'Ben', dept: 'Engineering', city: 'London', salary: 78000, years: 6 },
  { name: 'Chloe', dept: 'Sales', city: 'London', salary: 51000, years: 4 },
  { name: 'Dev', dept: 'Marketing', city: 'Bristol', salary: 47000, years: 3 },
  { name: 'Ella', dept: 'Engineering', city: 'Leeds', salary: 69000, years: 1 },
  { name: 'Finn', dept: 'Sales', city: 'Bristol', salary: 39000, years: 1 },
  { name: 'Grace', dept: 'Marketing', city: 'London', salary: 58000, years: 7 },
  { name: 'Hugo', dept: 'Engineering', city: 'Bristol', salary: 91000, years: 9 },
];
const COLS = ['name', 'dept', 'city', 'salary', 'years'] as const;
type Col = (typeof COLS)[number];
const NUMERIC: Col[] = ['salary', 'years'];
type Op = '==' | '!=' | '>' | '>=' | '<' | '<=' | 'isin';
interface Cond { col: Col; op: Op; value: string }

function test(row: Row, c: Cond) {
  const v = row[c.col];
  if (c.op === 'isin') return c.value.split(',').map((s) => s.trim()).includes(String(v));
  const rhs = NUMERIC.includes(c.col) ? Number(c.value) : c.value;
  switch (c.op) {
    case '==': return v === rhs;
    case '!=': return v !== rhs;
    case '>': return v > rhs;
    case '>=': return v >= rhs;
    case '<': return v < rhs;
    case '<=': return v <= rhs;
  }
}

const lit = (c: Cond) => (NUMERIC.includes(c.col) ? c.value : JSON.stringify(c.value));
const codeFor = (c: Cond) => (c.op === 'isin' ? `df["${c.col}"].isin([${c.value.split(',').map((s) => (NUMERIC.includes(c.col) ? s.trim() : JSON.stringify(s.trim()))).join(', ')}])` : `(df["${c.col}"] ${c.op} ${lit(c)})`);

export default function DataFrameFilterWidget() {
  const [conds, setConds] = useState<Cond[]>([{ col: 'dept', op: '==', value: 'Sales' }, { col: 'salary', op: '>', value: '40000' }]);
  const [join, setJoin] = useState<'&' | '|'>('&');
  const [negate, setNegate] = useState(false);

  const masks = useMemo(() => conds.map((c) => DF.map((r) => test(r, c))), [conds]);
  const final = DF.map((_, i) => {
    if (!masks.length) return true;
    const v = join === '&' ? masks.every((m) => m[i]) : masks.some((m) => m[i]);
    return negate ? !v : v;
  });
  const expr = conds.length ? `${negate ? '~(' : ''}${conds.map(codeFor).join(` ${join} `)}${negate ? ')' : ''}` : '';
  const set = (i: number, patch: Partial<Cond>) => setConds((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  return (
    <WidgetShell
      title="Boolean filtering a DataFrame"
      description="Build conditions; each produces a boolean Series (mask). Masks are combined element-wise with & (and), | (or) and ~ (not)."
      controls={
        <div className="w-full space-y-2">
          {conds.map((c, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <select value={c.col} onChange={(e) => set(i, { col: e.target.value as Col })} className="rounded border border-slate-200 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900">{COLS.map((x) => <option key={x}>{x}</option>)}</select>
              <select value={c.op} onChange={(e) => set(i, { op: e.target.value as Op })} className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-sm dark:border-slate-700 dark:bg-slate-900">{(['==', '!=', '>', '>=', '<', '<=', 'isin'] as Op[]).map((x) => <option key={x}>{x}</option>)}</select>
              <input value={c.value} onChange={(e) => set(i, { value: e.target.value })} className="w-40 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-sm dark:border-slate-700 dark:bg-slate-900" aria-label="Condition value" />
              <button onClick={() => setConds((cs) => cs.filter((_, j) => j !== i))} aria-label="Remove condition" className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" variant="secondary" onClick={() => setConds((cs) => [...cs, { col: 'city', op: '==', value: 'London' }])}><Plus className="h-3.5 w-3.5" /> Condition</Button>
            <label className="flex items-center gap-1 text-xs">Combine with
              <select value={join} onChange={(e) => setJoin(e.target.value as '&' | '|')} className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-900"><option value="&">&amp; (and)</option><option value="|">| (or)</option></select>
            </label>
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={negate} onChange={(e) => setNegate(e.target.checked)} className="accent-brand-600" /> negate with ~</label>
          </div>
        </div>
      }
      explain={<>Python’s <code>and</code>/<code>or</code> do not work on Series (they need a single True/False and raise <code>ValueError: The truth value of a Series is ambiguous</code>). Use <code>&amp;</code>, <code>|</code>, <code>~</code>, and wrap each comparison in parentheses because <code>&amp;</code> binds more tightly than <code>&gt;</code> or <code>==</code>.</>}
    >
      <pre className="mb-3 overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-100">{conds.length ? `mask = ${expr}\nresult = df[mask]   # ${final.filter(Boolean).length} of ${DF.length} rows` : 'result = df   # no conditions'}</pre>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr><th className="px-2 py-1">index</th>{COLS.map((c) => <th key={c} className="px-2 py-1">{c}</th>)}{conds.map((_, i) => <th key={i} className="px-2 py-1 font-mono">mask {i + 1}</th>)}<th className="px-2 py-1 font-mono">final</th></tr>
          </thead>
          <tbody>
            {DF.map((r, i) => (
              <tr key={i} className={`border-t border-slate-100 dark:border-slate-800 ${final[i] ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'text-slate-400'}`}>
                <td className="px-2 py-1 font-mono">{i}</td>
                {COLS.map((c) => <td key={c} className="px-2 py-1">{String(r[c])}</td>)}
                {masks.map((m, j) => <td key={j} className={`px-2 py-1 font-mono text-xs ${m[i] ? 'text-emerald-600' : 'text-rose-500'}`}>{m[i] ? 'True' : 'False'}</td>)}
                <td className={`px-2 py-1 font-mono text-xs font-semibold ${final[i] ? 'text-emerald-600' : 'text-rose-500'}`}>{final[i] ? 'True' : 'False'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">Note how the kept rows keep their original index labels — filtering does not renumber the index (use <code>.reset_index(drop=True)</code> if you need 0…n-1).</p>
    </WidgetShell>
  );
}
