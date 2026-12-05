import { useMemo, useState } from 'react';
import { Area, Bar, CartesianGrid, ComposedChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WidgetShell, Select, Slider, Metric, fmt } from './Shell';
import { binomialPmf, exponentialPdf, normalCdf, normalPdf, poissonPmf, uniformPdf } from '../lib/stats';

type Dist = 'normal' | 'binomial' | 'poisson' | 'exponential' | 'uniform';

export default function DistributionsWidget() {
  const [dist, setDist] = useState<Dist>('normal');
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [n, setN] = useState(20);
  const [p, setP] = useState(0.3);
  const [lambda, setLambda] = useState(4);
  const [rate, setRate] = useState(1);
  const [a, setA] = useState(0);
  const [b, setB] = useState(4);
  const [x, setX] = useState(1);

  const discrete = dist === 'binomial' || dist === 'poisson';
  type Pt = { x: number; f: number; shade?: number | null; le?: boolean };
  const { data, meanV, varV, cdfAtX, formula } = useMemo((): { data: Pt[]; meanV: number; varV: number; cdfAtX: number; formula: string } => {
    if (dist === 'normal') {
      const lo = mu - 4 * sigma;
      const pts = Array.from({ length: 161 }, (_, i) => { const xv = lo + (i * 8 * sigma) / 160; return { x: +xv.toFixed(3), f: normalPdf(xv, mu, sigma), shade: xv <= x ? normalPdf(xv, mu, sigma) : null }; });
      return { data: pts, meanV: mu, varV: sigma ** 2, cdfAtX: normalCdf(x, mu, sigma), formula: 'f(x) = (1 / (σ√(2π))) · e^(−(x−μ)² / (2σ²))' };
    }
    if (dist === 'exponential') {
      const hi = 6 / rate;
      const pts = Array.from({ length: 121 }, (_, i) => { const xv = (i * hi) / 120; return { x: +xv.toFixed(3), f: exponentialPdf(xv, rate), shade: xv <= x ? exponentialPdf(xv, rate) : null }; });
      return { data: pts, meanV: 1 / rate, varV: 1 / rate ** 2, cdfAtX: x < 0 ? 0 : 1 - Math.exp(-rate * x), formula: 'f(x) = λ e^(−λx),  x ≥ 0' };
    }
    if (dist === 'uniform') {
      const lo = a - 1;
      const hi = b + 1;
      const pts = Array.from({ length: 121 }, (_, i) => { const xv = lo + (i * (hi - lo)) / 120; return { x: +xv.toFixed(3), f: uniformPdf(xv, a, b), shade: xv <= x ? uniformPdf(xv, a, b) : null }; });
      return { data: pts, meanV: (a + b) / 2, varV: (b - a) ** 2 / 12, cdfAtX: Math.min(1, Math.max(0, (x - a) / (b - a))), formula: 'f(x) = 1 / (b − a)  for a ≤ x ≤ b' };
    }
    if (dist === 'binomial') {
      const pts = Array.from({ length: n + 1 }, (_, k) => ({ x: k, f: binomialPmf(k, n, p), le: k <= x }));
      const cdf = pts.filter((d) => d.x <= x).reduce((s, d) => s + d.f, 0);
      return { data: pts, meanV: n * p, varV: n * p * (1 - p), cdfAtX: cdf, formula: 'P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ' };
    }
    const kmax = Math.max(10, Math.ceil(lambda + 5 * Math.sqrt(lambda)));
    const pts = Array.from({ length: kmax + 1 }, (_, k) => ({ x: k, f: poissonPmf(k, lambda), le: k <= x }));
    return { data: pts, meanV: lambda, varV: lambda, cdfAtX: pts.filter((d) => d.x <= x).reduce((s, d) => s + d.f, 0), formula: 'P(X = k) = λᵏ e^(−λ) / k!' };
  }, [dist, mu, sigma, n, p, lambda, rate, a, b, x]);

  const xRange: [number, number] = dist === 'normal' ? [mu - 4 * sigma, mu + 4 * sigma] : dist === 'exponential' ? [0, 6 / rate] : dist === 'uniform' ? [a - 1, b + 1] : [0, data.length - 1];

  return (
    <WidgetShell
      title="Probability distributions"
      description="Change the parameters; the curve, mean, variance and cumulative probability are computed from the formulas below."
      controls={
        <>
          <Select label="distribution" value={dist} onChange={setDist} options={[{ value: 'normal', label: 'Normal' }, { value: 'binomial', label: 'Binomial' }, { value: 'poisson', label: 'Poisson' }, { value: 'exponential', label: 'Exponential' }, { value: 'uniform', label: 'Uniform' }]} />
          {dist === 'normal' && <><Slider label="μ (mean)" value={mu} min={-5} max={5} step={0.5} onChange={setMu} /><Slider label="σ (std dev)" value={sigma} min={0.2} max={4} step={0.1} onChange={setSigma} /></>}
          {dist === 'binomial' && <><Slider label="n (trials)" value={n} min={1} max={60} onChange={setN} /><Slider label="p (success prob.)" value={p} min={0.01} max={0.99} step={0.01} onChange={setP} /></>}
          {dist === 'poisson' && <Slider label="λ (rate)" value={lambda} min={0.5} max={20} step={0.5} onChange={setLambda} />}
          {dist === 'exponential' && <Slider label="λ (rate)" value={rate} min={0.1} max={4} step={0.1} onChange={setRate} />}
          {dist === 'uniform' && <><Slider label="a" value={a} min={-5} max={4} step={0.5} onChange={(v) => setA(Math.min(v, b - 0.5))} /><Slider label="b" value={b} min={-4} max={10} step={0.5} onChange={(v) => setB(Math.max(v, a + 0.5))} /></>}
          <Slider label="x for P(X ≤ x)" value={x} min={Math.floor(xRange[0])} max={Math.ceil(xRange[1])} step={discrete ? 1 : 0.1} onChange={setX} />
        </>
      }
      explain={<><b>{discrete ? 'PMF' : 'PDF'}:</b> <code>{formula}</code>. {discrete ? 'For discrete variables the bar heights are probabilities and sum to 1.' : 'For continuous variables the curve height is a density, not a probability; probabilities are areas under the curve.'} In Python: <code>scipy.stats.{dist === 'normal' ? `norm(loc=${mu}, scale=${sigma})` : dist === 'binomial' ? `binom(n=${n}, p=${p})` : dist === 'poisson' ? `poisson(mu=${lambda})` : dist === 'exponential' ? `expon(scale=1/${rate})` : `uniform(loc=${a}, scale=${b - a})`}.cdf({x})</code>.</>}
    >
      <div className="mb-3 grid grid-cols-3 gap-2 sm:max-w-md">
        <Metric label="Mean E[X]" value={fmt(meanV)} />
        <Metric label="Variance Var(X)" value={fmt(varV)} />
        <Metric label={`P(X ≤ ${x})`} value={fmt(cdfAtX, 4)} />
      </div>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ left: -10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
            <XAxis dataKey="x" type="number" domain={discrete ? ['dataMin - 0.5', 'dataMax + 0.5'] : xRange} tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={!discrete} />
            <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
            <Tooltip formatter={(v) => (typeof v === 'number' ? v.toFixed(4) : v)} labelFormatter={(l) => `x = ${l}`} />
            {discrete ? (
              <Bar dataKey="f" name={discrete ? 'P(X = k)' : 'f(x)'} fill="#6366f1" shape={(props: unknown) => {
                const pr = props as { x: number; y: number; width: number; height: number; payload: { le: boolean } };
                return <rect x={pr.x} y={pr.y} width={pr.width} height={pr.height} fill={pr.payload.le ? '#6366f1' : '#c7d2fe'} />;
              }} />
            ) : (
              <>
                <Area dataKey="shade" stroke="none" fill="#6366f1" fillOpacity={0.3} isAnimationActive={false} connectNulls={false} />
                <Area dataKey="f" name="density" stroke="#4f46e5" fill="none" strokeWidth={2} isAnimationActive={false} />
              </>
            )}
            <ReferenceLine x={meanV} stroke="#f43f5e" strokeDasharray="4 4" label={{ value: 'mean', fontSize: 10, fill: '#f43f5e' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </WidgetShell>
  );
}
