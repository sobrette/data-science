import { useMemo, useState } from 'react';
import { Area, ComposedChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Shuffle } from 'lucide-react';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { mean, normalSampler, seededRandom, std, tPdf, tQuantile, welchTTest } from '../lib/stats';

export default function HypothesisTestWidget() {
  const [effect, setEffect] = useState(3);
  const [n, setN] = useState(30);
  const [sd, setSd] = useState(10);
  const [alpha, setAlpha] = useState(0.05);
  const [seed, setSeed] = useState(11);

  const { a, b, test } = useMemo(() => {
    const z = normalSampler(seededRandom(seed));
    const a = Array.from({ length: n }, () => z(100, sd));
    const b = Array.from({ length: n }, () => z(100 + effect, sd));
    return { a, b, test: welchTTest(a, b, alpha) };
  }, [effect, n, sd, alpha, seed]);

  // Monte Carlo power estimate: fraction of 400 simulated experiments that reject H0.
  const power = useMemo(() => {
    const z = normalSampler(seededRandom(seed * 7919));
    let rejects = 0;
    const sims = 400;
    for (let s = 0; s < sims; s++) {
      const x = Array.from({ length: n }, () => z(100, sd));
      const y = Array.from({ length: n }, () => z(100 + effect, sd));
      if (welchTTest(x, y, alpha).p < alpha) rejects++;
    }
    return rejects / sims;
  }, [effect, n, sd, alpha, seed]);

  const crit = tQuantile(1 - alpha / 2, test.df);
  const R = Math.max(5, Math.abs(test.t) + 1);
  const curve = Array.from({ length: 201 }, (_, i) => {
    const t = -R + (2 * R * i) / 200;
    const f = tPdf(t, test.df);
    return { t: +t.toFixed(3), f, reject: Math.abs(t) >= crit ? f : null, pval: Math.abs(t) >= Math.abs(test.t) ? f : null };
  });
  const reject = test.p < alpha;
  const pooledSd = Math.sqrt((std(a) ** 2 + std(b) ** 2) / 2);

  return (
    <WidgetShell
      title="Two-sample hypothesis test (Welch's t-test)"
      description="Control ~ N(100, σ²) and treatment ~ N(100 + effect, σ²). H₀: the population means are equal. H₁: they differ (two-sided)."
      controls={
        <>
          <Slider label="true effect" value={effect} min={0} max={15} step={0.5} onChange={setEffect} />
          <Slider label="n per group" value={n} min={5} max={300} step={5} onChange={setN} />
          <Slider label="σ (noise)" value={sd} min={2} max={30} onChange={setSd} />
          <Slider label="α" value={alpha} min={0.01} max={0.2} step={0.01} onChange={setAlpha} />
          <Button size="sm" variant="secondary" onClick={() => setSeed((s) => s + 1)}><Shuffle className="h-3.5 w-3.5" /> Rerun experiment</Button>
        </>
      }
      explain={<>The <b>p-value</b> (dark shading) is the probability, assuming H₀ is true, of a t-statistic at least as extreme as the one observed. It is <i>not</i> the probability that H₀ is true. The light shading is the rejection region (|t| ≥ {fmt(crit, 2)}). Set the true effect to 0: you will still reject in about α of reruns — those are <b>Type I errors</b>. With a small effect and small n, power is low and you will often fail to detect a real difference (<b>Type II errors</b>). Equivalent Python: <code>scipy.stats.ttest_ind(treatment, control, equal_var=False)</code>.</>}
    >
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-6">
        <Metric label="mean(control)" value={fmt(mean(a), 2)} />
        <Metric label="mean(treatment)" value={fmt(mean(b), 2)} />
        <Metric label="t statistic" value={fmt(test.t, 3)} />
        <Metric label="df (Welch)" value={fmt(test.df, 1)} />
        <Metric label="p-value" value={test.p < 0.0001 ? '< 0.0001' : fmt(test.p, 4)} tone={reject ? 'good' : undefined} />
        <Metric label="Cohen's d" value={fmt((mean(b) - mean(a)) / pooledSd, 2)} />
      </div>
      <div className={`mb-3 rounded-lg px-3 py-2 text-sm ${reject ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
        Decision at α = {alpha}: <b>{reject ? 'reject H₀' : 'fail to reject H₀'}</b>. {Math.round((1 - alpha) * 100)}% CI for the difference: [{fmt(test.ci[0], 2)}, {fmt(test.ci[1], 2)}]. Simulated power for this design: <b>{Math.round(power * 100)}%</b> (400 simulated experiments).
      </div>
      <div className="h-60">
        <ResponsiveContainer>
          <ComposedChart data={curve}>
            <XAxis dataKey="t" type="number" domain={[-R, R]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
            <YAxis hide />
            <Area dataKey="reject" stroke="none" fill="#f59e0b" fillOpacity={0.25} isAnimationActive={false} />
            <Area dataKey="pval" stroke="none" fill="#f43f5e" fillOpacity={0.55} isAnimationActive={false} />
            <Area dataKey="f" stroke="#4f46e5" fill="none" strokeWidth={2} isAnimationActive={false} />
            <ReferenceLine x={test.t} stroke="#0f172a" strokeWidth={2} label={{ value: `t = ${test.t.toFixed(2)}`, fontSize: 10, position: 'top' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </WidgetShell>
  );
}
