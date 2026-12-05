import { useMemo, useState } from 'react';
import { WidgetShell, Select } from './Shell';

const CUSTOMERS = [
  { customer_id: 'C1', name: 'Ava', city: 'Leeds' },
  { customer_id: 'C2', name: 'Ben', city: 'London' },
  { customer_id: 'C3', name: 'Chloe', city: 'Bristol' },
  { customer_id: 'C4', name: 'Dev', city: 'London' },
];
const ORDERS = [
  { order_id: 101, customer_id: 'C1', amount: 25.0 },
  { order_id: 102, customer_id: 'C1', amount: 40.5 },
  { order_id: 103, customer_id: 'C3', amount: 12.0 },
  { order_id: 104, customer_id: 'C5', amount: 99.9 },
];
type How = 'inner' | 'left' | 'right' | 'outer';
type Out = { customer_id: string; name: string | null; city: string | null; order_id: number | null; amount: number | null; _merge: string };

/** Mirrors pandas.merge semantics for a single key, including row order rules. */
export function merge(how: How): Out[] {
  const out: Out[] = [];
  const matchedOrders = new Set<number>();
  const leftKeys = how === 'outer' ? [...new Set([...CUSTOMERS.map((c) => c.customer_id), ...ORDERS.map((o) => o.customer_id)])].sort() : null;
  if (how === 'right') {
    for (const o of ORDERS) {
      const cs = CUSTOMERS.filter((c) => c.customer_id === o.customer_id);
      if (cs.length) cs.forEach((c) => out.push({ ...c, order_id: o.order_id, amount: o.amount, _merge: 'both' }));
      else out.push({ customer_id: o.customer_id, name: null, city: null, order_id: o.order_id, amount: o.amount, _merge: 'right_only' });
    }
    return out;
  }
  const keys = leftKeys ?? CUSTOMERS.map((c) => c.customer_id);
  for (const k of keys) {
    const c = CUSTOMERS.find((x) => x.customer_id === k);
    const os = ORDERS.filter((o) => o.customer_id === k);
    os.forEach((o) => matchedOrders.add(o.order_id));
    if (c && os.length) os.forEach((o) => out.push({ ...c, order_id: o.order_id, amount: o.amount, _merge: 'both' }));
    else if (c && how !== 'inner') out.push({ ...c, order_id: null, amount: null, _merge: 'left_only' });
    else if (!c && how === 'outer') os.forEach((o) => out.push({ customer_id: k, name: null, city: null, order_id: o.order_id, amount: o.amount, _merge: 'right_only' }));
  }
  return out;
}

const cell = (v: unknown) => (v === null ? <span className="text-rose-500">NaN</span> : String(v));

export default function DataFrameMergeWidget() {
  const [how, setHow] = useState<How>('inner');
  const rows = useMemo(() => merge(how), [how]);
  const Table = ({ title, data }: { title: string; data: Record<string, unknown>[] }) => (
    <div>
      <div className="mb-1 font-mono text-xs text-slate-500">{title}</div>
      <table className="text-xs">
        <thead><tr>{Object.keys(data[0]).map((k) => <th key={k} className="px-2 py-1 text-left text-slate-500">{k}</th>)}</tr></thead>
        <tbody>{data.map((r, i) => <tr key={i} className="border-t border-slate-100 dark:border-slate-800">{Object.values(r).map((v, j) => <td key={j} className="px-2 py-1 font-mono">{String(v)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
  return (
    <WidgetShell
      title="pd.merge — SQL joins on DataFrames"
      description="Customer C2/C4 have no orders; order 104 belongs to C5, who is not in the customer table."
      controls={<Select label="how" value={how} onChange={setHow} options={(['inner', 'left', 'right', 'outer'] as How[]).map((h) => ({ value: h, label: h }))} />}
      explain={<>Missing matches become <code>NaN</code>. Because NaN is a float, the integer column <code>order_id</code> turns into <code>float64</code> in left/outer joins (e.g. <code>101.0</code>). <code>indicator=True</code> adds the <code>_merge</code> column — invaluable for checking joins. Always confirm row counts before and after a merge; add <code>validate="one_to_many"</code> to make pandas raise if the key relationship is not what you expect.</>}
    >
      <div className="flex flex-wrap gap-6">
        <Table title="customers" data={CUSTOMERS} />
        <Table title="orders" data={ORDERS} />
      </div>
      <pre className="my-3 overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-100">{`result = customers.merge(orders, on="customer_id", how="${how}", indicator=True)\nlen(result)  # ${rows.length}`}</pre>
      <table className="text-xs">
        <thead><tr>{['customer_id', 'name', 'city', 'order_id', 'amount', '_merge'].map((k) => <th key={k} className="px-2 py-1 text-left text-slate-500">{k}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const floaty = how === 'left' || how === 'outer';
            return (
              <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-2 py-1 font-mono">{r.customer_id}</td>
                <td className="px-2 py-1 font-mono">{cell(r.name)}</td>
                <td className="px-2 py-1 font-mono">{cell(r.city)}</td>
                <td className="px-2 py-1 font-mono">{r.order_id === null ? cell(null) : floaty && rows.some((x) => x.order_id === null) ? `${r.order_id}.0` : r.order_id}</td>
                <td className="px-2 py-1 font-mono">{r.amount === null ? cell(null) : r.amount.toFixed(1)}</td>
                <td className="px-2 py-1 font-mono">{r._merge}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </WidgetShell>
  );
}
