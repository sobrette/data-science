import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { gdStep, mseLoss, olsFit } from '../lib/ml';
import { linearData } from './data';

const PlotlyChart = lazy(() => import('./PlotlyChart'));

export default function GradientDescentWidget() {
  const pts = useMemo(() => linearData(30, 1.5, 3, 1.5, 21).map((p) => ({ x: p.x / 10, y: p.y / 10 })), []);
  const opt = useMemo(() => olsFit(pts), [pts]);
  const [lr, setLr] = useState(0.5);
  const [path, setPath] = useState([{ w: -1, b: 2 }]);
  const [running, setRunning] = useState(false);
  const timer = useRef<number>();

  const step = () => setPath((p) => {
    const last = p[p.length - 1];
    const next = gdStep(pts, last.w, last.b, lr);
    if (!Number.isFinite(next.w) || Math.abs(next.w) > 1e6) return p;
    return [...p, { w: next.w, b: next.b }];
  });

  useEffect(() => {
    if (!running) return;
    timer.current = window.setInterval(step, 120);
    return () => window.clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, lr]);

  const cur = path[path.length - 1];
  const grad = gdStep(pts, cur.w, cur.b, 0);
  const loss = mseLoss(pts, cur.w, cur.b);
  const diverging = path.length > 3 && mseLoss(pts, path[path.length - 1].w, path[path.length - 1].b) > mseLoss(pts, path[path.length - 2].w, path[path.length - 2].b);

  const surface = useMemo(() => {
    const ws = Array.from({ length: 50 }, (_, i) => -2 + (i * 6) / 49);
    const bs = Array.from({ length: 50 }, (_, i) => -2 + (i * 5) / 49);
    return { ws, bs, z: bs.map((b) => ws.map((w) => Math.log10(mseLoss(pts, w, b)))) };
  }, [pts]);

  return (
    <WidgetShell
      title="Gradient descent on mean squared error"
      description="Model: ŷ = w·x + b. Each step moves (w, b) a distance proportional to the learning rate, against the gradient."
      controls={
        <>
          <Slider label="learning rate η" value={lr} min={0.01} max={1.2} step={0.01} onChange={setLr} />
          <Button size="sm" onClick={step}><StepForward className="h-3.5 w-3.5" /> Step</Button>
          <Button size="sm" variant="secondary" onClick={() => setRunning((r) => !r)}>{running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {running ? 'Pause' : 'Run'}</Button>
          <Button size="sm" variant="ghost" onClick={() => { setRunning(false); setPath([{ w: -1, b: 2 }]); }}><RotateCcw className="h-3.5 w-3.5" /> Reset</Button>
        </>
      }
      explain={<>L(w, b) = (1/n) Σ (w·xᵢ + b − yᵢ)². Partial derivatives: ∂L/∂w = (2/n) Σ (ŷᵢ − yᵢ)·xᵢ and ∂L/∂b = (2/n) Σ (ŷᵢ − yᵢ). Update: w ← w − η·∂L/∂w, b ← b − η·∂L/∂b. Try η = 1.1: the steps overshoot and the loss grows — divergence. Very small η converges, but slowly. The contour plot (Plotly) shows log₁₀ of the loss surface; the white path is your descent; the star is the exact OLS optimum.</>}
    >
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-6">
        <Metric label="step" value={path.length - 1} />
        <Metric label="w" value={fmt(cur.w)} />
        <Metric label="b" value={fmt(cur.b)} />
        <Metric label="loss" value={fmt(loss, 4)} tone={diverging ? 'bad' : undefined} />
        <Metric label="∂L/∂w, ∂L/∂b" value={`${fmt(grad.dw, 2)}, ${fmt(grad.db, 2)}`} />
        <Metric label="optimum (w*, b*)" value={`${fmt(opt.slope, 2)}, ${fmt(opt.intercept, 2)}`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Suspense fallback={<div className="h-80 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />}>
          <PlotlyChart
            ariaLabel="Loss surface contour with gradient descent path"
            height={320}
            data={[
              { type: 'contour', x: surface.ws, y: surface.bs, z: surface.z, colorscale: 'Viridis', showscale: false, contours: { coloring: 'heatmap' }, hoverinfo: 'skip' },
              { type: 'scatter', mode: 'lines+markers', x: path.map((p) => p.w), y: path.map((p) => p.b), line: { color: 'white', width: 2 }, marker: { size: 4, color: 'white' }, name: 'path' },
              { type: 'scatter', mode: 'markers', x: [opt.slope], y: [opt.intercept], marker: { symbol: 'star', size: 14, color: '#f43f5e' }, name: 'optimum' },
            ]}
            layout={{ showlegend: false, xaxis: { title: { text: 'w' }, range: [-2, 4] }, yaxis: { title: { text: 'b' }, range: [-2, 3] } }}
          />
        </Suspense>
        <div className="h-80">
          <div className="text-xs text-slate-500">Loss by step</div>
          <ResponsiveContainer>
            <LineChart data={path.map((p, i) => ({ i, loss: mseLoss(pts, p.w, p.b) }))}>
              <XAxis dataKey="i" tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <YAxis scale="log" domain={['auto', 'auto']} tick={{ fontSize: 10 }} stroke="#94a3b8" allowDataOverflow />
              <Tooltip formatter={(v) => (typeof v === 'number' ? v.toFixed(5) : v)} />
              <Line dataKey="loss" stroke="#6366f1" dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </WidgetShell>
  );
}
