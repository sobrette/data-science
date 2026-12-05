import { useMemo, useState } from 'react';
import { WidgetShell } from './Shell';

const parseShape = (s: string): number[] | null => {
  const t = s.replace(/[()\s]/g, '');
  if (t === '') return [];
  const parts = t.split(',').filter((p) => p !== '');
  const nums = parts.map(Number);
  return nums.every((n) => Number.isInteger(n) && n >= 0) ? nums : null;
};

/** NumPy broadcasting: align trailing dims; each pair must be equal or contain a 1. */
export function broadcastShapes(a: number[], b: number[]) {
  const n = Math.max(a.length, b.length);
  const pa = [...Array(n - a.length).fill(1), ...a];
  const pb = [...Array(n - b.length).fill(1), ...b];
  const steps: { i: number; da: number; db: number; ok: boolean; out: number | null }[] = [];
  let ok = true;
  for (let i = 0; i < n; i++) {
    const da = pa[i];
    const db = pb[i];
    const good = da === db || da === 1 || db === 1;
    if (!good) ok = false;
    steps.push({ i, da, db, ok: good, out: good ? Math.max(da, db) === 1 ? 1 : da === 1 ? db : da : null });
  }
  return { padA: pa, padB: pb, steps, ok, result: ok ? steps.map((s) => s.out as number) : null };
}

const fmtShape = (s: number[]) => `(${s.join(', ')}${s.length === 1 ? ',' : ''})`;

export default function BroadcastingWidget() {
  const [a, setA] = useState('(3, 1)');
  const [b, setB] = useState('(4,)');
  const sa = parseShape(a);
  const sb = parseShape(b);
  const res = useMemo(() => (sa && sb ? broadcastShapes(sa, sb) : null), [sa, sb]);

  // Concrete small example for 2-D results: A = arange(prod).reshape(shapeA), B likewise; compute A + B element-wise.
  const example = useMemo(() => {
    if (!res?.ok || !sa || !sb || res.result!.length !== 2 || res.result!.some((d) => d > 6)) return null;
    const [R, C] = res.result!;
    const [ar, ac] = res.padA;
    const [br, bc] = res.padB;
    const A = (r: number, c: number) => (r % ar) * ac + (c % ac);
    const B = (r: number, c: number) => ((r % br) * bc + (c % bc)) * 10;
    return Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => ({ a: A(ar === 1 ? 0 : r, ac === 1 ? 0 : c), b: B(br === 1 ? 0 : r, bc === 1 ? 0 : c) })));
  }, [res, sa, sb]);

  return (
    <WidgetShell
      title="Broadcasting rules"
      description="Enter two array shapes. The rules are applied right-to-left exactly as NumPy does."
      controls={
        <>
          {[['Shape of A', a, setA], ['Shape of B', b, setB]].map(([l, v, set]) => (
            <label key={l as string} className="flex flex-col gap-1 text-xs font-medium">{l as string}
              <input value={v as string} onChange={(e) => (set as (s: string) => void)(e.target.value)} className="w-32 rounded-md border border-slate-200 bg-white px-2 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900" />
            </label>
          ))}
          <div className="flex flex-wrap gap-1 text-xs">
            {[['(3, 1)', '(4,)'], ['(2, 3)', '(3,)'], ['(2, 3)', '(2,)'], ['(5, 1, 4)', '(3, 1)'], ['(4,)', '()']].map(([x, y]) => (
              <button key={x + y} onClick={() => { setA(x); setB(y); }} className="rounded border border-slate-200 px-2 py-1 font-mono hover:border-brand-400 dark:border-slate-700">{x} + {y}</button>
            ))}
          </div>
        </>
      }
      explain={<>1) If the shapes have different lengths, pad the shorter one with 1s <i>on the left</i>. 2) Compare dimensions pair by pair: they are compatible if equal or if one of them is 1. 3) A size-1 dimension is “stretched” (virtually — no data is copied) to match. Otherwise NumPy raises <code>ValueError: operands could not be broadcast together</code>.</>}
    >
      {!sa || !sb ? (
        <p className="text-sm text-rose-600">Shapes must look like (3, 1) or (4,).</p>
      ) : (
        res && (
          <>
            <table className="font-mono text-sm">
              <tbody>
                <tr><td className="pr-4 text-slate-500">A padded</td>{res.padA.map((d, i) => <td key={i} className="w-12 text-center">{d}</td>)}</tr>
                <tr><td className="pr-4 text-slate-500">B padded</td>{res.padB.map((d, i) => <td key={i} className="w-12 text-center">{d}</td>)}</tr>
                <tr><td className="pr-4 text-slate-500">check</td>{res.steps.map((s) => <td key={s.i} className={`w-12 text-center ${s.ok ? 'text-emerald-600' : 'text-rose-600'}`}>{s.ok ? '✓' : '✗'}</td>)}</tr>
                <tr><td className="pr-4 text-slate-500">result</td>{res.steps.map((s) => <td key={s.i} className="w-12 text-center font-semibold">{s.out ?? '—'}</td>)}</tr>
              </tbody>
            </table>
            <div className={`mt-3 rounded-lg p-3 font-mono text-sm ${res.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'}`}>
              {res.ok ? `(A + B).shape == ${fmtShape(res.result!)}` : `ValueError: operands could not be broadcast together with shapes ${fmtShape(sa)} ${fmtShape(sb)}`}
            </div>
            {example && (
              <div className="mt-4">
                <div className="mb-1 text-xs text-slate-500">Concrete example: A = np.arange(…).reshape{fmtShape(sa)}, B = np.arange(…).reshape{fmtShape(sb)} * 10. Each cell shows a + b.</div>
                <table className="border-separate border-spacing-1 font-mono text-xs">
                  <tbody>{example.map((row, r) => <tr key={r}>{row.map((cell, c) => <td key={c} className="rounded border border-slate-200 px-2 py-1 text-center dark:border-slate-700"><span className="text-brand-600">{cell.a}</span>+<span className="text-rose-500">{cell.b}</span>=<b>{cell.a + cell.b}</b></td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
          </>
        )
      )}
    </WidgetShell>
  );
}
