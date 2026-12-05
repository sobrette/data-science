import { useMemo, useState } from 'react';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { Plot } from './Plot';
import { olsFit, mseLoss, type Point } from '../lib/ml';
import { linearData } from './data';

export default function LinearRegressionWidget() {
  const [noise, setNoise] = useState(2);
  const [seed, setSeed] = useState(5);
  const [extra, setExtra] = useState<Point[]>([]);
  const [w, setW] = useState(1);
  const [b, setB] = useState(2);
  const [showResid, setShowResid] = useState(true);
  const base = useMemo(() => linearData(25, 1.5, 3, noise, seed), [noise, seed]);
  const pts = [...base, ...extra];
  const fit = useMemo(() => olsFit(pts), [pts]);
  const manualLoss = mseLoss(pts, w, b);
  const line = (m: number, c: number) => [{ x: 0, y: c }, { x: 10, y: c + m * 10 }];

  return (
    <WidgetShell
      title="Linear regression by ordinary least squares"
      description="Click the plot to add points (try an outlier!). The green line is the exact OLS solution; the dashed line is yours to adjust."
      controls={
        <>
          <Slider label="noise σ" value={noise} min={0} max={6} step={0.5} onChange={setNoise} />
          <Slider label="your slope w" value={w} min={-2} max={4} step={0.05} onChange={setW} />
          <Slider label="your intercept b" value={b} min={-5} max={10} step={0.1} onChange={setB} />
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={showResid} onChange={(e) => setShowResid(e.target.checked)} className="accent-brand-600" /> residuals</label>
          <Button size="sm" variant="secondary" onClick={() => { setExtra([]); setSeed((s) => s + 1); }}>New data</Button>
          {extra.length > 0 && <Button size="sm" variant="ghost" onClick={() => setExtra([])}>Remove {extra.length} added</Button>}
        </>
      }
      explain={<>OLS picks the slope and intercept that minimise the mean squared error: ŵ = Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)², b̂ = ȳ − ŵx̄. The data were generated from y = 3 + 1.5x + noise, so with little noise the fit recovers those numbers. R² = 1 − SS<sub>res</sub>/SS<sub>tot</sub> is the share of variance explained. Because errors are <i>squared</i>, one outlier can drag the line a long way. In scikit-learn: <code>LinearRegression().fit(X, y)</code> then <code>.coef_</code> and <code>.intercept_</code>.</>}
    >
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-6">
        <Metric label="OLS slope ŵ" value={fmt(fit.slope)} />
        <Metric label="OLS intercept b̂" value={fmt(fit.intercept)} />
        <Metric label="R²" value={fmt(fit.r2)} />
        <Metric label="OLS MSE" value={fmt(fit.mse)} tone="good" />
        <Metric label="RMSE / MAE" value={`${fmt(fit.rmse, 2)} / ${fmt(fit.mae, 2)}`} />
        <Metric label="Your MSE" value={fmt(manualLoss)} tone={manualLoss <= fit.mse + 1e-9 ? 'good' : 'bad'} />
      </div>
      <Plot
        ariaLabel="Scatter plot with regression lines"
        xDomain={[0, 10]}
        yDomain={[-5, 25]}
        points={pts.map((p, i) => ({ ...p, color: i >= base.length ? '#f59e0b' : '#6366f1' }))}
        lines={[{ points: line(fit.slope, fit.intercept), color: '#10b981', width: 2.5 }, { points: line(w, b), color: '#f43f5e', dash: '6 4' }]}
        onClick={(x, y) => setExtra((e) => [...e, { x, y }])}
        xLabel="x"
        yLabel="y"
      >
        {(sx, sy) => showResid && pts.map((p, i) => <line key={i} x1={sx(p.x)} x2={sx(p.x)} y1={sy(p.y)} y2={sy(fit.intercept + fit.slope * p.x)} stroke="#10b981" strokeOpacity={0.5} strokeDasharray="2 2" />)}
      </Plot>
    </WidgetShell>
  );
}
