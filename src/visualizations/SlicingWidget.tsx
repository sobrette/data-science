import { useMemo, useState } from 'react';
import { WidgetShell } from './Shell';
import { sliceIndices } from './pySlice';

const parse = (s: string): number | null => (s.trim() === '' ? null : Number.isInteger(Number(s)) ? Number(s) : NaN);

export default function SlicingWidget() {
  const [text, setText] = useState('PYTHON');
  const [kind, setKind] = useState<'str' | 'list'>('str');
  const [start, setStart] = useState('1');
  const [stop, setStop] = useState('4');
  const [step, setStep] = useState('');
  const items = kind === 'str' ? [...text] : text.split(',').map((s) => s.trim()).filter(Boolean);
  const literal = kind === 'str' ? JSON.stringify(text) : `[${items.join(', ')}]`;

  const result = useMemo(() => {
    const [a, b, c] = [parse(start), parse(stop), parse(step)];
    if ([a, b, c].some((v) => Number.isNaN(v))) return { error: 'TypeError: slice indices must be integers or None' };
    try {
      return { idx: sliceIndices(items.length, a, b, c) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [start, stop, step, items.length]);

  const expr = `seq[${start}:${stop}${step !== '' ? `:${step}` : ''}]`;
  const selected = new Set(result.idx ?? []);
  const value = result.idx ? (kind === 'str' ? JSON.stringify(result.idx.map((i) => items[i]).join('')) : `[${result.idx.map((i) => items[i]).join(', ')}]`) : null;

  return (
    <WidgetShell
      title="Indexing and slicing explorer"
      description="Type any start, stop and step (leave blank for the default). The highlighted cells are exactly what CPython would select."
      controls={
        <>
          <label className="flex flex-col gap-1 text-xs font-medium">Sequence type
            <select className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900" value={kind} onChange={(e) => { const k = e.target.value as 'str' | 'list'; setKind(k); setText(k === 'str' ? 'PYTHON' : '10, 20, 30, 40, 50, 60'); }}>
              <option value="str">str</option><option value="list">list (comma separated)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">Value
            <input className="w-48 rounded-md border border-slate-200 bg-white px-2 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          {[['start', start, setStart], ['stop', stop, setStop], ['step', step, setStep]].map(([l, v, set]) => (
            <label key={l as string} className="flex flex-col gap-1 text-xs font-medium">{l as string}
              <input className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900" value={v as string} placeholder="—" onChange={(e) => (set as (s: string) => void)(e.target.value)} />
            </label>
          ))}
        </>
      }
      explain={<>Rules: <code>start</code> is included, <code>stop</code> is excluded; negative indices count from the end (<code>-1</code> is the last item); out-of-range slice bounds are clipped instead of raising <code>IndexError</code>; a negative step walks backwards, and its defaults become “from the end to before the start”.</>}
    >
      <div className="overflow-x-auto">
        <table className="mx-auto border-separate border-spacing-1 font-mono text-sm">
          <tbody>
            <tr>{items.map((_, i) => <td key={i} className="text-center text-[10px] text-slate-400">{i}</td>)}</tr>
            <tr>
              {items.map((ch, i) => (
                <td key={i} className={`h-10 min-w-10 rounded-md border px-2 text-center ${selected.has(i) ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-200 dark:border-slate-700'}`}>
                  {ch}
                  {result.idx && selected.has(i) && <div className="text-[9px] opacity-75">#{result.idx.indexOf(i) + 1}</div>}
                </td>
              ))}
            </tr>
            <tr>{items.map((_, i) => <td key={i} className="text-center text-[10px] text-slate-400">{i - items.length}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <div className="mt-4 rounded-lg bg-slate-900 p-3 font-mono text-sm text-slate-100">
        <div><span className="text-slate-500">&gt;&gt;&gt; </span>seq = {literal}</div>
        <div><span className="text-slate-500">&gt;&gt;&gt; </span>{expr}</div>
        <div className={result.error ? 'text-rose-300' : 'text-emerald-300'}>{result.error ?? value}</div>
      </div>
    </WidgetShell>
  );
}
