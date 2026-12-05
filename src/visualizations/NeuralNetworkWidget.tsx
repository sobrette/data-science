import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { WidgetShell, Slider, Select, Metric, fmt } from './Shell';
import { Button } from '../components/ui';
import { Plot, CLASS_COLORS } from './Plot';
import { initMLP, mlpForward, mlpTrainEpoch, type MLP } from '../lib/ml';
import { seededRandom } from '../lib/stats';
import { probColor, shapes } from './data';

export default function NeuralNetworkWidget() {
  const [kind, setKind] = useState<'xor' | 'circles' | 'moons'>('circles');
  const [hidden, setHidden] = useState(6);
  const [lr, setLr] = useState(0.5);
  const [seed, setSeed] = useState(1);
  const data = useMemo(() => shapes(kind, 200, 3), [kind]);
  const net = useRef<MLP>(initMLP(hidden, seededRandom(seed)));
  const [epoch, setEpoch] = useState(0);
  const [losses, setLosses] = useState<number[]>([]);
  const [running, setRunning] = useState(false);

  const reset = () => {
    net.current = initMLP(hidden, seededRandom(seed));
    setEpoch(0);
    setLosses([]);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, [hidden, kind, seed]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      let l = 0;
      for (let i = 0; i < 10; i++) l = mlpTrainEpoch(net.current, data, lr);
      setEpoch((e) => e + 10);
      setLosses((ls) => [...ls.slice(-299), l]);
    }, 50);
    return () => window.clearInterval(id);
  }, [running, data, lr]);

  const acc = data.filter((p) => (mlpForward(net.current, p.x, p.y).out >= 0.5 ? 1 : 0) === p.label).length / data.length;
  const n = net.current;
  const maxW = Math.max(1e-6, ...n.W1.flat().map(Math.abs), ...n.W2.map(Math.abs));

  return (
    <WidgetShell
      title="A neural network learning a non-linear boundary"
      description="2 inputs → hidden layer (tanh) → 1 output (sigmoid), trained with full-batch backpropagation on binary cross-entropy."
      controls={
        <>
          <Select label="dataset" value={kind} onChange={setKind} options={[{ value: 'circles', label: 'Circles' }, { value: 'xor', label: 'XOR' }, { value: 'moons', label: 'Moons' }]} />
          <Slider label="hidden units" value={hidden} min={1} max={12} onChange={setHidden} />
          <Slider label="learning rate" value={lr} min={0.01} max={2} step={0.01} onChange={setLr} />
          <Button size="sm" onClick={() => setRunning((r) => !r)}>{running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {running ? 'Pause' : 'Train'}</Button>
          <Button size="sm" variant="ghost" onClick={() => { setRunning(false); setSeed((s) => s + 1); }}><RotateCcw className="h-3.5 w-3.5" /> Re-initialise</Button>
        </>
      }
      explain={<>Forward pass: hⱼ = tanh(w⁽¹⁾ⱼ·x + b⁽¹⁾ⱼ), ŷ = σ(Σ w⁽²⁾ⱼhⱼ + b⁽²⁾). Backpropagation applies the chain rule: ∂L/∂z_out = ŷ − y, ∂L/∂hⱼ = (ŷ − y)·w⁽²⁾ⱼ, and tanh′(a) = 1 − tanh²(a). With 1 hidden unit the network is barely more than logistic regression and cannot solve circles or XOR; a few hidden units can bend the boundary. Line thickness in the diagram shows |weight|, colour shows sign (indigo +, rose −).</>}
    >
      <div className="mb-3 grid grid-cols-3 gap-2 sm:max-w-md">
        <Metric label="epoch" value={epoch} />
        <Metric label="loss" value={losses.length ? fmt(losses[losses.length - 1], 4) : '—'} />
        <Metric label="training accuracy" value={`${fmt(acc * 100, 1)}%`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <Plot ariaLabel="Neural network decision surface" xDomain={[-2.5, 2.5]} yDomain={[-2.5, 2.5]} background={(x, y) => probColor(mlpForward(n, x, y).out)} backgroundResolution={45} points={data.map((p) => ({ x: p.x, y: p.y, color: CLASS_COLORS[p.label], r: 3 }))} />
        <div className="space-y-3">
          <svg viewBox="0 0 200 220" className="w-full" role="img" aria-label="Network diagram">
            {n.W1.map((w, j) => {
              const hy = 15 + (j * 190) / Math.max(1, hidden - 1 || 1);
              return (
                <g key={j}>
                  {[70, 150].map((iy, i) => <line key={i} x1={20} y1={iy} x2={100} y2={hidden === 1 ? 110 : hy} stroke={w[i] >= 0 ? '#6366f1' : '#f43f5e'} strokeWidth={0.5 + (3 * Math.abs(w[i])) / maxW} />)}
                  <line x1={100} y1={hidden === 1 ? 110 : hy} x2={180} y2={110} stroke={n.W2[j] >= 0 ? '#6366f1' : '#f43f5e'} strokeWidth={0.5 + (3 * Math.abs(n.W2[j])) / maxW} />
                  <circle cx={100} cy={hidden === 1 ? 110 : hy} r={7} fill="#e2e8f0" stroke="#64748b" />
                </g>
              );
            })}
            {[70, 150].map((y, i) => <g key={i}><circle cx={20} cy={y} r={9} fill="#c7d2fe" stroke="#4f46e5" /><text x={20} y={y + 3} fontSize={8} textAnchor="middle">x{i + 1}</text></g>)}
            <circle cx={180} cy={110} r={10} fill="#fde68a" stroke="#d97706" /><text x={180} y={113} fontSize={8} textAnchor="middle">ŷ</text>
          </svg>
          <div className="h-28">
            <ResponsiveContainer>
              <LineChart data={losses.map((l, i) => ({ i, l }))}>
                <XAxis dataKey="i" hide /><YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" width={30} />
                <Line dataKey="l" stroke="#6366f1" dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}
