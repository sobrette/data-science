import { useMemo, useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Shuffle } from 'lucide-react';
import { WidgetShell, Select, Slider, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { histogram, mean, normalPdf, normalSampler, seededRandom, std } from '../lib/stats';

type Pop = 'uniform' | 'exponential' | 'bimodal';
const POP_INFO: Record<Pop, { mu: number; sigma: number; label: string }> = {
  uniform: { mu: 5, sigma: 10 / Math.sqrt(12), label: 'Uniform(0, 10)' },
  exponential: { mu: 2, sigma: 2, label: 'Exponential (mean 2) — right-skewed' },
  bimodal: { mu: 5, sigma: Math.sqrt(0.25 + 9), label: '50/50 mix of N(2, 0.5²) and N(8, 0.5²)' },
};

export default function CltWidget() {
  const [pop, setPop] = useState<Pop>('exponential');
  const [n, setN] = useState(30);
  const [reps, setReps] = useState(2000);
  const [seed, setSeed] = useState(1);

  const { means, popSample } = useMemo(() => {
    const r = seededRandom(seed);
    const z = normalSampler(r);
    const draw = () => (pop === 'uniform' ? r() * 10 : pop === 'exponential' ? -2 * Math.log(1 - r()) : r() < 0.5 ? z(2, 0.5) : z(8, 0.5));
    const popSample = Array.from({ length: 4000 }, draw);
    const means = Array.from({ length: reps }, () => mean(Array.from({ length: n }, draw)));
    return { means, popSample };
  }, [pop, n, reps, seed]);

  const info = POP_INFO[pop];
  const se = info.sigma / Math.sqrt(n);
  const lo = Math.min(...means);
  const hi = Math.max(...means);
  const bins = histogram(means, 30, lo, hi);
  const width = bins[0].x1 - bins[0].x0;
  const data = bins.map((b) => ({ x: +b.mid.toFixed(3), density: b.count / (reps * width), normal: normalPdf(b.mid, info.mu, se) }));
  const popBins = histogram(popSample, 30).map((b) => ({ x: +b.mid.toFixed(2), count: b.count }));

  return (
    <WidgetShell
      title="Central limit theorem & sampling distributions"
      description="Draw many samples of size n from a non-normal population and plot the distribution of their means."
      controls={
        <>
          <Select label="population" value={pop} onChange={setPop} options={(Object.keys(POP_INFO) as Pop[]).map((p) => ({ value: p, label: POP_INFO[p].label }))} />
          <Slider label="sample size n" value={n} min={1} max={200} onChange={setN} />
          <Slider label="number of samples" value={reps} min={200} max={5000} step={100} onChange={setReps} />
          <Button size="sm" variant="secondary" onClick={() => setSeed((s) => s + 1)}><Shuffle className="h-3.5 w-3.5" /> New random draw</Button>
        </>
      }
      explain={<>The CLT says the sampling distribution of the mean approaches <b>Normal(μ, σ/√n)</b> as n grows, whatever the population shape (given finite variance). The red curve is that theoretical normal; the bars are your simulated means. <b>Standard error</b> = σ/√n: quadrupling n halves it. With n = 1 you just see the population itself.</>}
    >
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Metric label="Population μ" value={fmt(info.mu)} />
        <Metric label="Mean of sample means" value={fmt(mean(means))} />
        <Metric label="Theoretical SE σ/√n" value={fmt(se)} />
        <Metric label="Observed SD of means" value={fmt(std(means))} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <div>
          <div className="text-xs text-slate-500">Population (4,000 draws)</div>
          <div className="h-56">
            <ResponsiveContainer><ComposedChart data={popBins}><XAxis dataKey="x" tick={{ fontSize: 10 }} stroke="#94a3b8" /><YAxis hide /><Bar dataKey="count" fill="#94a3b8" isAnimationActive={false} /></ComposedChart></ResponsiveContainer>
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Sampling distribution of the mean ({reps} samples, n = {n})</div>
          <div className="h-56">
            <ResponsiveContainer>
              <ComposedChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis dataKey="x" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <Tooltip formatter={(v) => (typeof v === 'number' ? v.toFixed(3) : v)} />
                <Bar dataKey="density" fill="#6366f1" isAnimationActive={false} />
                <Line dataKey="normal" stroke="#f43f5e" dot={false} strokeWidth={2} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}
