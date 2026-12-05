import { useMemo, useState } from 'react';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { Plot, CLUSTER_COLORS } from './Plot';
import { assign, inertia, updateCentroids, type Point } from '../lib/ml';
import { clusters } from './data';
import { seededRandom } from '../lib/stats';

export default function KMeansWidget() {
  const [trueK, setTrueK] = useState(3);
  const [k, setK] = useState(3);
  const [spread, setSpread] = useState(0.8);
  const [seed, setSeed] = useState(2);
  const [initSeed, setInitSeed] = useState(1);
  const points = useMemo(() => clusters(trueK, 40, spread, seed), [trueK, spread, seed]);
  const initial = useMemo(() => {
    const r = seededRandom(initSeed * 31 + k);
    return Array.from({ length: k }, () => points[Math.floor(r() * points.length)]);
  }, [points, k, initSeed]);
  const [state, setState] = useState<{ centroids: Point[]; labels: number[] | null; phase: 'assign' | 'update'; iter: number; key: string }>({ centroids: initial, labels: null, phase: 'assign', iter: 0, key: '' });
  const key = `${trueK}-${k}-${spread}-${seed}-${initSeed}`;
  const s = state.key === key ? state : { centroids: initial, labels: null, phase: 'assign' as const, iter: 0, key };

  const step = () => {
    if (s.phase === 'assign') setState({ ...s, labels: assign(points, s.centroids), phase: 'update' });
    else setState({ ...s, centroids: updateCentroids(points, s.labels!, s.centroids), phase: 'assign', iter: s.iter + 1 });
  };
  const runToConvergence = () => {
    let c = s.centroids;
    let labels = assign(points, c);
    let it = s.iter;
    for (let i = 0; i < 100; i++) {
      const next = updateCentroids(points, labels, c);
      it++;
      const moved = next.some((p, j) => Math.hypot(p.x - c[j].x, p.y - c[j].y) > 1e-9);
      c = next;
      labels = assign(points, c);
      if (!moved) break;
    }
    setState({ centroids: c, labels, phase: 'update', iter: it, key });
  };
  const labels = s.labels;

  return (
    <WidgetShell
      title="K-means clustering, one step at a time"
      description="Alternate two steps: assign each point to its nearest centroid, then move each centroid to the mean of its points."
      controls={
        <>
          <Slider label="true clusters in data" value={trueK} min={2} max={6} onChange={setTrueK} />
          <Slider label="k (clusters to find)" value={k} min={1} max={6} onChange={setK} />
          <Slider label="cluster spread" value={spread} min={0.3} max={2} step={0.1} onChange={setSpread} />
          <Button size="sm" onClick={step}>{s.phase === 'assign' ? '1. Assign points' : '2. Update centroids'}</Button>
          <Button size="sm" variant="secondary" onClick={runToConvergence}>Run to convergence</Button>
          <Button size="sm" variant="ghost" onClick={() => setInitSeed((v) => v + 1)}>New random init</Button>
          <Button size="sm" variant="ghost" onClick={() => setSeed((v) => v + 1)}>New data</Button>
        </>
      }
      explain={<>K-means minimises <b>inertia</b> — the sum of squared distances from points to their centroid. Each step can only lower (or keep) inertia, so it always converges, but possibly to a poor local minimum: try several random initialisations (scikit-learn does this with <code>n_init</code> and uses smarter k-means++ seeding). Features must be on comparable scales because the algorithm uses Euclidean distance.</>}
    >
      <div className="mb-3 grid grid-cols-3 gap-2 sm:max-w-md">
        <Metric label="iteration" value={s.iter} />
        <Metric label="next step" value={s.phase} />
        <Metric label="inertia" value={labels ? fmt(inertia(points, labels, s.centroids), 2) : '—'} />
      </div>
      <Plot
        ariaLabel="K-means clustering plot"
        xDomain={[-1, 11]}
        yDomain={[-1, 11]}
        points={[
          ...points.map((p, i) => ({ ...p, r: 3.5, color: labels ? CLUSTER_COLORS[labels[i] % CLUSTER_COLORS.length] : '#94a3b8' })),
          ...s.centroids.map((c, j) => ({ ...c, r: 9, color: CLUSTER_COLORS[j % CLUSTER_COLORS.length], stroke: '#0f172a', title: `centroid ${j}` })),
        ]}
      />
    </WidgetShell>
  );
}
