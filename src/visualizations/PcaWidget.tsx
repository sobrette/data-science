import { useMemo, useState } from 'react';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { Plot } from './Plot';
import { pca2d } from '../lib/ml';
import { normalSampler, seededRandom } from '../lib/stats';

export default function PcaWidget() {
  const [rho, setRho] = useState(0.8);
  const [sx, setSx] = useState(2);
  const [project, setProject] = useState(false);
  const points = useMemo(() => {
    const z = normalSampler(seededRandom(12));
    return Array.from({ length: 150 }, () => {
      const a = z();
      const b = z();
      return { x: sx * a, y: rho * a + Math.sqrt(1 - rho * rho) * b };
    });
  }, [rho, sx]);
  const p = useMemo(() => pca2d(points), [points]);
  const [pc1, pc2] = p.components;
  const len = (l: number) => 2 * Math.sqrt(l);
  const projected = points.map((q) => {
    const t = (q.x - p.mean.x) * pc1.x + (q.y - p.mean.y) * pc1.y;
    return { x: p.mean.x + t * pc1.x, y: p.mean.y + t * pc1.y };
  });

  return (
    <WidgetShell
      title="Principal component analysis in 2-D"
      description="PCA finds orthogonal directions of maximum variance: the eigenvectors of the covariance matrix."
      controls={
        <>
          <Slider label="correlation ρ" value={rho} min={-0.99} max={0.99} step={0.01} onChange={setRho} />
          <Slider label="spread of x" value={sx} min={0.3} max={3} step={0.1} onChange={setSx} />
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={project} onChange={(e) => setProject(e.target.checked)} className="accent-brand-600" /> project onto PC1 (reduce 2-D → 1-D)</label>
        </>
      }
      explain={<>Covariance matrix C = [[{fmt(p.cov[0][0], 2)}, {fmt(p.cov[0][1], 2)}], [{fmt(p.cov[1][0], 2)}, {fmt(p.cov[1][1], 2)}]]. Its eigenvalues λ₁ = {fmt(p.eigenvalues[0], 3)} and λ₂ = {fmt(p.eigenvalues[1], 3)} are the variances along each component; explained variance ratio = λᵢ / (λ₁ + λ₂). Projecting onto PC1 keeps {fmt(p.explained[0] * 100, 1)}% of the variance. Always standardise features with different units before PCA, or the largest-scale feature dominates. sklearn: <code>PCA(n_components=1).fit_transform(X)</code>.</>}
    >
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Metric label="PC1 direction" value={`(${fmt(pc1.x, 2)}, ${fmt(pc1.y, 2)})`} />
        <Metric label="PC2 direction" value={`(${fmt(pc2.x, 2)}, ${fmt(pc2.y, 2)})`} />
        <Metric label="explained by PC1" value={`${fmt(p.explained[0] * 100, 1)}%`} />
        <Metric label="explained by PC2" value={`${fmt(p.explained[1] * 100, 1)}%`} />
      </div>
      <Plot
        ariaLabel="PCA scatter plot with principal axes"
        xDomain={[-7, 7]}
        yDomain={[-4, 4]}
        height={340}
        points={(project ? projected : points).map((q) => ({ ...q, r: 3, color: project ? '#10b981' : '#6366f1' }))}
        lines={[
          { points: [{ x: p.mean.x - pc1.x * len(p.eigenvalues[0]), y: p.mean.y - pc1.y * len(p.eigenvalues[0]) }, { x: p.mean.x + pc1.x * len(p.eigenvalues[0]), y: p.mean.y + pc1.y * len(p.eigenvalues[0]) }], color: '#f43f5e', width: 3 },
          { points: [{ x: p.mean.x - pc2.x * len(p.eigenvalues[1]), y: p.mean.y - pc2.y * len(p.eigenvalues[1]) }, { x: p.mean.x + pc2.x * len(p.eigenvalues[1]), y: p.mean.y + pc2.y * len(p.eigenvalues[1]) }], color: '#f59e0b', width: 3 },
        ]}
        xLabel="feature 1"
        yLabel="feature 2"
      />
    </WidgetShell>
  );
}
