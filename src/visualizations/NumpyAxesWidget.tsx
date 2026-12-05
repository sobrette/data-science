import { useMemo, useState } from 'react';
import { WidgetShell, Select, Slider } from './Shell';

type Agg = 'sum' | 'mean' | 'max';
const aggFn = (a: Agg, xs: number[]) => (a === 'sum' ? xs.reduce((p, c) => p + c, 0) : a === 'mean' ? xs.reduce((p, c) => p + c, 0) / xs.length : Math.max(...xs));
const show = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, ''));

export default function NumpyAxesWidget() {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [axis, setAxis] = useState<'none' | '0' | '1'>('0');
  const [agg, setAgg] = useState<Agg>('sum');
  const [hover, setHover] = useState<number | null>(null);
  const data = useMemo(() => Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => r * cols + c + 1)), [rows, cols]);

  const result = useMemo(() => {
    if (axis === 'none') return [aggFn(agg, data.flat())];
    if (axis === '0') return Array.from({ length: cols }, (_, c) => aggFn(agg, data.map((r) => r[c])));
    return data.map((r) => aggFn(agg, r));
  }, [axis, agg, data, cols]);

  const inGroup = (r: number, c: number) => hover !== null && (axis === 'none' || (axis === '0' ? c === hover : r === hover));
  const shape = axis === 'none' ? '()  — a scalar' : axis === '0' ? `(${cols},)` : `(${rows},)`;

  return (
    <WidgetShell
      title="Axes in a 2-D NumPy array"
      description="Hover over a result cell to see which input values were combined."
      controls={
        <>
          <Slider label="rows (shape[0])" value={rows} min={1} max={5} onChange={setRows} />
          <Slider label="columns (shape[1])" value={cols} min={1} max={6} onChange={setCols} />
          <Select label="aggregation" value={agg} onChange={setAgg} options={[{ value: 'sum', label: 'sum' }, { value: 'mean', label: 'mean' }, { value: 'max', label: 'max' }]} />
          <Select label="axis" value={axis} onChange={setAxis} options={[{ value: '0', label: 'axis=0' }, { value: '1', label: 'axis=1' }, { value: 'none', label: 'axis=None' }]} />
        </>
      }
      explain={<><b>axis=0</b> collapses the rows dimension: one result per column (“down the rows”). <b>axis=1</b> collapses the columns dimension: one result per row. The axis you pass is the one that <i>disappears</i> from the shape. The same rule applies to Pandas: <code>df.sum(axis=0)</code> sums each column.</>}
    >
      <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1 font-mono text-xs text-slate-500">arr.shape == ({rows}, {cols})</div>
          <table className="border-separate border-spacing-1 font-mono text-sm">
            <tbody>
              {data.map((row, r) => (
                <tr key={r}>
                  {row.map((v, c) => <td key={c} className={`h-10 w-12 rounded border text-center ${inGroup(r, c) ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-200 dark:border-slate-700'}`}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="text-2xl text-slate-300">→</div>
        <div>
          <div className="mb-1 font-mono text-xs text-slate-500">arr.{agg}({axis === 'none' ? '' : `axis=${axis}`}).shape == {shape}</div>
          <div className={`flex gap-1 ${axis === '1' ? 'flex-col' : ''}`}>
            {result.map((v, i) => (
              <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="flex h-10 min-w-12 cursor-default items-center justify-center rounded border border-emerald-400 bg-emerald-50 px-2 font-mono text-sm dark:bg-emerald-950/40">
                {show(v)}
              </div>
            ))}
          </div>
        </div>
      </div>
      <pre className="mt-4 rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-100">{`import numpy as np
arr = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
arr.${agg}(${axis === 'none' ? '' : `axis=${axis}`})   # -> ${axis === 'none' ? show(result[0]) : `array([${result.map(show).join(', ')}])`}`}</pre>
    </WidgetShell>
  );
}
