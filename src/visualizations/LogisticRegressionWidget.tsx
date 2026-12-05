import { lazy, Suspense, useMemo, useState } from 'react';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { trainLogistic, confusion } from '../lib/ml';
import { blobs2 } from './data';

const PlotlyChart = lazy(() => import('./PlotlyChart'));

export default function LogisticRegressionWidget() {
  const [sep, setSep] = useState(2.5);
  const [l2, setL2] = useState(0);
  const [epochs, setEpochs] = useState(300);
  const [seed, setSeed] = useState(8);
  const data = useMemo(() => blobs2(120, sep, seed), [sep, seed]);
  const model = useMemo(() => trainLogistic(data, { lr: 0.5, epochs, l2 }), [data, epochs, l2]);
  const scores = data.map((p) => model.predict(p.x, p.y));
  const m = confusion(scores, data.map((p) => p.label), 0.5);

  const grid = useMemo(() => {
    const xs = Array.from({ length: 60 }, (_, i) => -5 + (i * 10) / 59);
    const ys = Array.from({ length: 60 }, (_, i) => -5 + (i * 10) / 59);
    return { xs, ys, z: ys.map((y) => xs.map((x) => model.predict(x, y))) };
  }, [model]);

  return (
    <WidgetShell
      title="Logistic regression: probabilities and the decision boundary"
      description="Trained here with batch gradient descent on log-loss. Background colour = predicted P(class 1)."
      controls={
        <>
          <Slider label="class separation" value={sep} min={0} max={6} step={0.25} onChange={setSep} />
          <Slider label="L2 penalty λ" value={l2} min={0} max={1} step={0.01} onChange={setL2} />
          <Slider label="training epochs" value={epochs} min={1} max={1000} onChange={setEpochs} />
          <Button size="sm" variant="secondary" onClick={() => setSeed((s) => s + 1)}>New sample</Button>
        </>
      }
      explain={<>z = w₁x₁ + w₂x₂ + b; p = σ(z) = 1/(1+e<sup>−z</sup>). The boundary p = 0.5 is where z = 0 — a straight line, so logistic regression is a <b>linear</b> classifier. Log-loss = −mean[y·log p + (1−y)·log(1−p)]. Increasing λ shrinks the weights, making probabilities less extreme (the colour gradient widens). In scikit-learn the regularisation strength is <code>C = 1/λ</code> (smaller C → stronger penalty).</>}
    >
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-6">
        <Metric label="w₁" value={fmt(model.w1)} />
        <Metric label="w₂" value={fmt(model.w2)} />
        <Metric label="b" value={fmt(model.b)} />
        <Metric label="final log-loss" value={fmt(model.losses[model.losses.length - 1], 4)} />
        <Metric label="training accuracy" value={`${fmt(m.accuracy * 100, 1)}%`} />
        <Metric label="TP / FP / FN / TN" value={`${m.tp}/${m.fp}/${m.fn}/${m.tn}`} />
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />}>
        <PlotlyChart
          ariaLabel="Logistic regression probability surface"
          height={420}
          data={[
            { type: 'heatmap', x: grid.xs, y: grid.ys, z: grid.z, zmin: 0, zmax: 1, colorscale: [[0, '#fecdd3'], [0.5, '#f8fafc'], [1, '#c7d2fe']], colorbar: { title: { text: 'P(y=1)' }, thickness: 12 } },
            { type: 'contour', x: grid.xs, y: grid.ys, z: grid.z, showscale: false, contours: { start: 0.5, end: 0.5, size: 0.1, coloring: 'lines' }, line: { color: '#0f172a', width: 2 }, hoverinfo: 'skip' },
            { type: 'scatter', mode: 'markers', x: data.filter((p) => p.label === 0).map((p) => p.x), y: data.filter((p) => p.label === 0).map((p) => p.y), marker: { color: '#f43f5e', size: 7, line: { color: 'white', width: 1 } }, name: 'class 0' },
            { type: 'scatter', mode: 'markers', x: data.filter((p) => p.label === 1).map((p) => p.x), y: data.filter((p) => p.label === 1).map((p) => p.y), marker: { color: '#6366f1', size: 7, line: { color: 'white', width: 1 } }, name: 'class 1' },
          ]}
          layout={{ xaxis: { range: [-5, 5], title: { text: 'x₁' } }, yaxis: { range: [-5, 5], title: { text: 'x₂' } }, legend: { orientation: 'h', y: -0.15 } }}
        />
      </Suspense>
    </WidgetShell>
  );
}
