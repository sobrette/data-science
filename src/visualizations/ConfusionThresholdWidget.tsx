import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WidgetShell, Slider, Metric, fmt } from './Shell';
import { confusion, rocCurve } from '../lib/ml';
import { normalSampler, seededRandom, sigmoidish } from './scoreSim';

export default function ConfusionThresholdWidget() {
  const [threshold, setThreshold] = useState(0.5);
  const [prevalence, setPrevalence] = useState(0.2);
  const [quality, setQuality] = useState(1.5);
  const { scores, labels } = useMemo(() => {
    const r = seededRandom(17);
    const z = normalSampler(r);
    const labels: number[] = [];
    const scores: number[] = [];
    for (let i = 0; i < 1000; i++) {
      const y = r() < prevalence ? 1 : 0;
      labels.push(y);
      scores.push(sigmoidish(z(y ? quality / 2 : -quality / 2, 1)));
    }
    return { scores, labels };
  }, [prevalence, quality]);
  const c = confusion(scores, labels, threshold);
  const roc = useMemo(() => rocCurve(scores, labels), [scores, labels]);
  const rocData = roc.points.filter((_, i) => i % 5 === 0 || i === roc.points.length - 1).map((p) => ({ fpr: +p.fpr.toFixed(4), tpr: +p.tpr.toFixed(4) }));
  const prData = roc.points.filter((p, i) => p.tpr > 0 && (i % 5 === 0)).map((p) => ({ recall: +p.tpr.toFixed(4), precision: +p.precision.toFixed(4) }));

  const Cell = ({ label, v, good }: { label: string; v: number; good: boolean }) => (
    <div className={`rounded-lg p-3 text-center ${good ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-rose-50 dark:bg-rose-950/40'}`}>
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className="text-xl font-semibold tabular-nums">{v}</div>
    </div>
  );

  return (
    <WidgetShell
      title="Confusion matrix, thresholds, ROC and PR curves"
      description="1,000 simulated cases with model scores. Move the threshold and watch the trade-off between precision and recall."
      controls={
        <>
          <Slider label="decision threshold" value={threshold} min={0.01} max={0.99} step={0.01} onChange={setThreshold} />
          <Slider label="positive class prevalence" value={prevalence} min={0.01} max={0.5} step={0.01} onChange={setPrevalence} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="model separation" value={quality} min={0} max={4} step={0.1} onChange={setQuality} />
        </>
      }
      explain={<>Precision = TP/(TP+FP): of the cases we flagged, how many were real? Recall (TPR) = TP/(TP+FN): of the real cases, how many did we catch? Lowering the threshold raises recall and usually lowers precision. Set prevalence to 1–2%: accuracy stays high even for a useless model (predicting “negative” for everyone is ~98% accurate) — that is why imbalanced problems use precision/recall, PR-AUC and cost-based thresholds. ROC-AUC (= {fmt(roc.auc, 3)}) is threshold-independent and insensitive to prevalence.</>}
    >
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div>
          <div className="mb-1 text-xs text-slate-500">rows = actual, columns = predicted</div>
          <div className="grid grid-cols-2 gap-2">
            <Cell label="TN (actual 0, pred 0)" v={c.tn} good />
            <Cell label="FP (actual 0, pred 1)" v={c.fp} good={false} />
            <Cell label="FN (actual 1, pred 0)" v={c.fn} good={false} />
            <Cell label="TP (actual 1, pred 1)" v={c.tp} good />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Metric label="Accuracy" value={fmt(c.accuracy)} />
            <Metric label="Precision" value={fmt(c.precision)} />
            <Metric label="Recall (TPR)" value={fmt(c.recall)} />
            <Metric label="F1" value={fmt(c.f1)} />
            <Metric label="FPR" value={fmt(c.fpr)} />
            <Metric label="ROC-AUC" value={fmt(roc.auc)} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-64">
            <div className="text-xs text-slate-500">ROC curve</div>
            <ResponsiveContainer>
              <LineChart data={rocData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis dataKey="fpr" type="number" domain={[0, 1]} tick={{ fontSize: 10 }} stroke="#94a3b8" label={{ value: 'FPR', fontSize: 10, position: 'insideBottom', offset: -2 }} />
                <YAxis type="number" domain={[0, 1]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <Tooltip />
                <Line dataKey="tpr" stroke="#6366f1" dot={false} isAnimationActive={false} />
                <ReferenceDot x={c.fpr} y={c.recall} r={5} fill="#f43f5e" stroke="white" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="h-64">
            <div className="text-xs text-slate-500">Precision–recall curve</div>
            <ResponsiveContainer>
              <LineChart data={prData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis dataKey="recall" type="number" domain={[0, 1]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <YAxis type="number" domain={[0, 1]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <Tooltip />
                <Line dataKey="precision" stroke="#10b981" dot={false} isAnimationActive={false} />
                <ReferenceDot x={c.recall} y={c.precision} r={5} fill="#f43f5e" stroke="white" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}
