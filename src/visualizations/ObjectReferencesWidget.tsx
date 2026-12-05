import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { WidgetShell } from './Shell';
import { Button } from '../components/ui';

type Obj = { id: number; type: 'list'; items: number[] } | { id: number; type: 'int'; value: number };
interface Heap { names: Record<string, number>; objects: Record<number, Obj>; nextId: number; log: string[] }

const START: Heap = { names: {}, objects: {}, nextId: 1, log: [] };

type NewObj = { type: 'list'; items: number[] } | { type: 'int'; value: number };
const alloc = (h: Heap, o: NewObj) => {
  const id = h.nextId;
  return { heap: { ...h, nextId: id + 1, objects: { ...h.objects, [id]: { ...o, id } as Obj } }, id };
};

const listOf = (h: Heap, name: string) => {
  const o = h.objects[h.names[name]];
  return o && o.type === 'list' ? o : null;
};

interface Op { code: string; needs: string[]; kind?: 'list' | 'int'; apply: (h: Heap) => Heap }

const OPS: Op[] = [
  { code: 'a = [1, 2, 3]', needs: [], apply: (h) => { const r = alloc(h, { type: 'list', items: [1, 2, 3] }); return { ...r.heap, names: { ...r.heap.names, a: r.id } }; } },
  { code: 'b = a', needs: ['a'], apply: (h) => ({ ...h, names: { ...h.names, b: h.names.a } }) },
  { code: 'c = a.copy()', needs: ['a'], kind: 'list', apply: (h) => { const r = alloc(h, { type: 'list', items: [...listOf(h, 'a')!.items] }); return { ...r.heap, names: { ...r.heap.names, c: r.id } }; } },
  { code: 'b.append(4)', needs: ['b'], kind: 'list', apply: (h) => { const o = listOf(h, 'b')!; return { ...h, objects: { ...h.objects, [o.id]: { ...o, items: [...o.items, 4] } } }; } },
  { code: 'a[0] = 99', needs: ['a'], kind: 'list', apply: (h) => { const o = listOf(h, 'a')!; return { ...h, objects: { ...h.objects, [o.id]: { ...o, items: [99, ...o.items.slice(1)] } } }; } },
  { code: 'b += [5]', needs: ['b'], kind: 'list', apply: (h) => { const o = listOf(h, 'b')!; return { ...h, objects: { ...h.objects, [o.id]: { ...o, items: [...o.items, 5] } } }; } },
  { code: 'b = b + [6]', needs: ['b'], kind: 'list', apply: (h) => { const r = alloc(h, { type: 'list', items: [...listOf(h, 'b')!.items, 6] }); return { ...r.heap, names: { ...r.heap.names, b: r.id } }; } },
  { code: 'x = 1000', needs: [], apply: (h) => { const r = alloc(h, { type: 'int', value: 1000 }); return { ...r.heap, names: { ...r.heap.names, x: r.id } }; } },
  { code: 'y = x', needs: ['x'], apply: (h) => ({ ...h, names: { ...h.names, y: h.names.x } }) },
  { code: 'y += 1', needs: ['y'], kind: 'int', apply: (h) => { const o = h.objects[h.names.y] as Extract<Obj, { type: 'int' }>; const r = alloc(h, { type: 'int', value: o.value + 1 }); return { ...r.heap, names: { ...r.heap.names, y: r.id } }; } },
];

const repr = (o: Obj) => (o.type === 'list' ? `[${o.items.join(', ')}]` : String(o.value));
const eq = (a: Obj, b: Obj) => repr(a) === repr(b) && a.type === b.type;

export default function ObjectReferencesWidget() {
  const [heap, setHeap] = useState<Heap>(START);
  const names = Object.keys(heap.names).sort();
  const live = new Set(Object.values(heap.names));
  const objects = Object.values(heap.objects).filter((o) => live.has(o.id));
  const freed = Object.values(heap.objects).filter((o) => !live.has(o.id));
  const pairs = names.flatMap((n, i) => names.slice(i + 1).map((m) => [n, m] as const)).filter(([n, m]) => heap.objects[heap.names[n]].type === heap.objects[heap.names[m]].type);

  const can = (op: Op) => op.needs.every((n) => n in heap.names) && (!op.kind || op.needs.every((n) => heap.objects[heap.names[n]]?.type === op.kind));

  return (
    <WidgetShell
      title="Names, objects and references"
      description="Run statements in any order. Python variables are names that point at objects; assignment never copies."
      controls={
        <div className="flex flex-wrap gap-2">
          {OPS.map((op) => (
            <button key={op.code} disabled={!can(op)} onClick={() => setHeap((h) => ({ ...op.apply(h), log: [...h.log, op.code] }))} className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs hover:border-brand-400 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900">
              {op.code}
            </button>
          ))}
          <Button size="sm" variant="ghost" onClick={() => setHeap(START)}><RotateCcw className="h-3.5 w-3.5" /> Reset</Button>
        </div>
      }
      explain={<><code>b = a</code> binds a second name to the <i>same</i> list, so mutations through either name are visible through both. <code>b += [5]</code> mutates a list in place (it calls <code>list.__iadd__</code>), but <code>b = b + [6]</code> builds a new list. Integers are immutable, so <code>y += 1</code> must create a new int object and rebind <code>y</code>. Object ids here are illustrative labels; real ids come from <code>id()</code>.</>}
    >
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase text-slate-500">Statements run</div>
          <pre className="min-h-[80px] rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-100">{heap.log.length ? heap.log.join('\n') : '# nothing yet'}</pre>
        </div>
        <div>
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2">
            <div className="text-xs font-semibold uppercase text-slate-500">Names</div>
            <div className="text-xs font-semibold uppercase text-slate-500">Objects in memory</div>
            {objects.map((o) => {
              const pointing = names.filter((n) => heap.names[n] === o.id);
              return (
                <div key={o.id} className="contents">
                  <div className="flex flex-col gap-1">
                    {pointing.map((n) => <span key={n} className="rounded bg-brand-100 px-2 py-0.5 text-center font-mono text-sm font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-200">{n} ──▶</span>)}
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">
                    <span className="rounded bg-slate-100 px-1.5 text-[10px] text-slate-500 dark:bg-slate-800">obj#{o.id} · {o.type}</span>
                    <span className="font-mono text-sm">{repr(o)}</span>
                    <span className="ml-auto text-[10px] text-slate-400">refcount {pointing.length}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {freed.length > 0 && <p className="mt-3 text-xs text-slate-500">No longer referenced (CPython frees these immediately when the reference count hits 0): {freed.map((o) => `obj#${o.id} ${repr(o)}`).join(', ')}</p>}
          {pairs.length > 0 && (
            <table className="mt-4 text-xs">
              <thead><tr className="text-left text-slate-500"><th className="pr-4">Expression</th><th className="pr-4">==</th><th>is</th></tr></thead>
              <tbody>
                {pairs.map(([n, m]) => {
                  const A = heap.objects[heap.names[n]];
                  const B = heap.objects[heap.names[m]];
                  return (
                    <tr key={n + m} className="font-mono">
                      <td className="pr-4">{n} vs {m}</td>
                      <td className="pr-4">{String(eq(A, B) ? 'True' : 'False')}</td>
                      <td>{A.id === B.id ? 'True' : 'False'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </WidgetShell>
  );
}
