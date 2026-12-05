import { useMemo, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { mean, normalSampler, seededRandom, std, tQuantile } from '../lib/stats';

export default function ConfidenceIntervalWidget() {
  const [level, setLevel] = useState(0.95);
  const [n, setN] = useState(15);
  const [count, setCount] = useState(60);
  const [seed, setSeed] = useState(3);
  const MU = 50;
  const SIGMA = 10;

  const intervals = useMemo(() => {
    const z = normalSampler(seededRandom(seed));
    const crit = tQuantile(1 - (1 - level) / 2, n - 1);
    return Array.from({ length: count }, () => {
      const s = Array.from({ length: n }, () => z(MU, SIGMA));
      const m = mean(s);
      const half = (crit * std(s)) / Math.sqrt(n);
      return { m, lo: m - half, hi: m + half, covers: m - half <= MU && MU <= m + half };
    });
  }, [level, n, count, seed]);

  const covered = intervals.filter((i) => i.covers).length;
  const lo = MU - 25;
  const hi = MU + 25;
  const sx = (v: number) => ((Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * 100;

  return (
    <WidgetShell
      title="What a confidence interval really means"
      description={`Each line is a ${Math.round(level * 100)}% t-interval computed from a fresh sample of n = ${n} drawn from Normal(μ = 50, σ = 10).`}
      controls={
        <>
          <Slider label="confidence level" value={level} min={0.5} max={0.99} step={0.01} onChange={setLevel} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="sample size n" value={n} min={3} max={100} onChange={setN} />
          <Slider label="intervals" value={count} min={20} max={200} step={10} onChange={setCount} />
          <Button size="sm" variant="secondary" onClick={() => setSeed((s) => s + 1)}><Shuffle className="h-3.5 w-3.5" /> Resample</Button>
        </>
      }
      explain={<>The procedure captures the true mean in about {Math.round(level * 100)}% of repeated samples — that is the “confidence”. Any single computed interval either contains μ or it does not; it is <b>wrong</b> to say “there is a 95% probability μ is in this particular interval” in frequentist statistics. Formula: x̄ ± t<sub>α/2, n−1</sub> · s/√n. Larger n gives narrower intervals; higher confidence gives wider ones.</>}
    >
      <div className="mb-3 grid grid-cols-3 gap-2 sm:max-w-lg">
        <Metric label="Intervals containing μ" value={`${covered} / ${intervals.length}`} />
        <Metric label="Observed coverage" value={`${fmt((covered / intervals.length) * 100, 1)}%`} tone={Math.abs(covered / intervals.length - level) < 0.06 ? 'good' : undefined} />
        <Metric label="Mean width" value={fmt(mean(intervals.map((i) => i.hi - i.lo)), 2)} />
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-950">
        <svg viewBox={`0 0 100 ${intervals.length * 3}`} preserveAspectRatio="none" className="h-80 w-full" role="img" aria-label="Simulated confidence intervals">
          <line x1={sx(MU)} x2={sx(MU)} y1={0} y2={intervals.length * 3} stroke="#10b981" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {intervals.map((iv, i) => (
            <g key={i}>
              <line x1={sx(iv.lo)} x2={sx(iv.hi)} y1={i * 3 + 1.5} y2={i * 3 + 1.5} stroke={iv.covers ? '#6366f1' : '#f43f5e'} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
              <circle cx={sx(iv.m)} cy={i * 3 + 1.5} r={0.5} fill={iv.covers ? '#4338ca' : '#be123c'} />
            </g>
          ))}
        </svg>
        <div className="flex justify-between text-[10px] text-slate-400"><span>{lo}</span><span className="text-emerald-600">μ = {MU}</span><span>{hi}</span></div>
      </div>
    </WidgetShell>
  );
}
