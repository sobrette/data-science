import { useMemo, useState } from 'react';
import { WidgetShell, Slider, Select, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { Plot, CLASS_COLORS } from './Plot';
import { buildTree, treePredict, type TreeNode } from '../lib/ml';
import { shapes, blobs2 } from './data';

function TreeText({ node, indent = '' }: { node: TreeNode; indent?: string }): JSX.Element {
  if (node.leaf) return <div className="whitespace-pre">{indent}→ predict class {node.prediction}  (samples: {node.counts[0] + node.counts[1]}, value: [{node.counts.join(', ')}])</div>;
  return (
    <>
      <div className="whitespace-pre">{indent}if {node.feature === 'x' ? 'x₁' : 'x₂'} ≤ {node.threshold.toFixed(2)}:   (gini={node.gini.toFixed(3)}, samples={node.counts[0] + node.counts[1]})</div>
      <TreeText node={node.left} indent={indent + '    '} />
      <div className="whitespace-pre">{indent}else:</div>
      <TreeText node={node.right} indent={indent + '    '} />
    </>
  );
}

const countLeaves = (n: TreeNode): number => (n.leaf ? 1 : countLeaves(n.left) + countLeaves(n.right));

export default function DecisionTreeWidget() {
  const [depth, setDepth] = useState(3);
  const [kind, setKind] = useState<'blobs' | 'xor' | 'moons'>('xor');
  const [seed, setSeed] = useState(4);
  const train = useMemo(() => (kind === 'blobs' ? blobs2(160, 2.5, seed) : shapes(kind, 160, seed, 0.2)), [kind, seed]);
  const test = useMemo(() => (kind === 'blobs' ? blobs2(160, 2.5, seed + 1000) : shapes(kind, 160, seed + 1000, 0.2)), [kind, seed]);
  const tree = useMemo(() => buildTree(train, depth), [train, depth]);
  const acc = (d: typeof train) => d.filter((p) => treePredict(tree, p) === p.label).length / d.length;
  const dom: [number, number] = kind === 'blobs' ? [-5, 5] : [-2.2, 2.2];

  return (
    <WidgetShell
      title="Decision tree (CART with Gini impurity)"
      description="The tree is grown greedily: at each node it tries every threshold on every feature and keeps the split with the lowest weighted Gini impurity."
      controls={
        <>
          <Select label="dataset" value={kind} onChange={setKind} options={[{ value: 'xor', label: 'XOR' }, { value: 'moons', label: 'Moons' }, { value: 'blobs', label: 'Two blobs' }]} />
          <Slider label="max_depth" value={depth} min={1} max={10} onChange={setDepth} />
          <Button size="sm" variant="secondary" onClick={() => setSeed((s) => s + 1)}>New sample</Button>
        </>
      }
      explain={<>Gini = 1 − Σ pₖ². A pure node has Gini 0. Splits are axis-aligned, so boundaries are staircases. Watch the gap between train and test accuracy as max_depth grows: deep trees memorise noise (<b>overfitting</b>) — the reason random forests average many randomised trees. sklearn: <code>DecisionTreeClassifier(max_depth={depth}, criterion="gini")</code>.</>}
    >
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Metric label="train accuracy" value={`${fmt(acc(train) * 100, 1)}%`} />
        <Metric label="test accuracy (fresh sample)" value={`${fmt(acc(test) * 100, 1)}%`} tone={acc(train) - acc(test) > 0.08 ? 'bad' : 'good'} />
        <Metric label="leaves" value={countLeaves(tree)} />
        <Metric label="root Gini" value={fmt(tree.leaf ? 0 : tree.gini)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Plot ariaLabel="Decision regions of the tree" xDomain={dom} yDomain={dom} background={(x, y) => (treePredict(tree, { x, y }) ? 'rgba(99,102,241,0.18)' : 'rgba(244,63,94,0.18)')} backgroundResolution={70} points={train.map((p) => ({ x: p.x, y: p.y, color: CLASS_COLORS[p.label], r: 3.5 }))} xLabel="x₁" yLabel="x₂" />
        <div className="max-h-[400px] overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100"><TreeText node={tree} /></div>
      </div>
    </WidgetShell>
  );
}
