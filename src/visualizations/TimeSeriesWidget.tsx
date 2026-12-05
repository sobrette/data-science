import { useMemo, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { WidgetShell, Slider } from './Shell';
import { Button } from '../components/ui';
import { decomposeAdditive } from '../lib/ml';
import { normalSampler, seededRandom } from '../lib/stats';

export default function TimeSeriesWidget() {
  const [trend, setTrend] = useState(1.2);
  const [amp, setAmp] = useState(15);
  const [noise, setNoise] = useState(4);
  const [period, setPeriod] = useState(12);
  const [seed, setSeed] = useState(1);
  const series = useMemo(() => {
    const z = normalSampler(seededRandom(seed));
    return Array.from({ length: 72 }, (_, t) => 100 + trend * t + amp * Math.sin((2 * Math.PI * t) / period) + z(0, noise));
  }, [trend, amp, noise, period, seed]);
  const d = useMemo(() => decomposeAdditive(series, period), [series, period]);
  const rows = series.map((y, t) => ({ t, observed: +y.toFixed(2), trend: d.trend[t] === null ? null : +(d.trend[t] as number).toFixed(2), seasonal: +d.seasonal[t].toFixed(2), resid: d.resid[t] === null ? null : +(d.resid[t] as number).toFixed(2) }));
  const Chart = ({ k, color, h = 'h-28' }: { k: keyof (typeof rows)[number]; color: string; h?: string }) => (
    <div className={h}>
      <div className="text-xs font-medium text-slate-500">{k}</div>
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
          <XAxis dataKey="t" tick={{ fontSize: 9 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" domain={['auto', 'auto']} />
          <Tooltip />
          <Line dataKey={k} stroke={color} dot={false} isAnimationActive={false} connectNulls={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
  return (
    <WidgetShell
      title="Time-series decomposition (classical, additive)"
      description="Synthetic monthly series: y = 100 + trend·t + amplitude·sin(2πt/period) + noise."
      controls={
        <>
          <Slider label="trend per step" value={trend} min={-2} max={3} step={0.1} onChange={setTrend} />
          <Slider label="seasonal amplitude" value={amp} min={0} max={40} onChange={setAmp} />
          <Slider label="noise σ" value={noise} min={0} max={15} step={0.5} onChange={setNoise} />
          <Slider label="season period" value={period} min={3} max={24} onChange={setPeriod} />
          <Button size="sm" variant="secondary" onClick={() => setSeed((s) => s + 1)}>New noise</Button>
        </>
      }
      explain={<>Trend = centred moving average over one full period ({period % 2 === 0 ? `a 2×${period} MA because the period is even` : `${period} points`}); seasonal = average detrended value at each position in the cycle (centred to sum to zero); residual = observed − trend − seasonal. The first and last {Math.floor(period / 2)} points have no trend estimate. Equivalent: <code>statsmodels.tsa.seasonal.seasonal_decompose(y, model="additive", period={period})</code>.</>}
    >
      <Chart k="observed" color="#0f172a" h="h-40" />
      <Chart k="trend" color="#6366f1" />
      <Chart k="seasonal" color="#10b981" />
      <Chart k="resid" color="#f43f5e" />
    </WidgetShell>
  );
}
