import type { ReactNode } from 'react';

export interface PlotPoint { x: number; y: number; color?: string; r?: number; stroke?: string; title?: string }
export interface PlotLine { points: { x: number; y: number }[]; color?: string; width?: number; dash?: string }

export interface PlotProps {
  xDomain: [number, number];
  yDomain: [number, number];
  points?: PlotPoint[];
  lines?: PlotLine[];
  /** Background colouring: returns a CSS colour for the cell centred at (x, y). */
  background?: (x: number, y: number) => string;
  backgroundResolution?: number;
  onClick?: (x: number, y: number, e: React.MouseEvent) => void;
  width?: number;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  children?: (sx: (x: number) => number, sy: (y: number) => number) => ReactNode;
  ariaLabel: string;
}

const ticks = (lo: number, hi: number, n = 5) => {
  const step = (hi - lo) / n;
  return Array.from({ length: n + 1 }, (_, i) => lo + i * step);
};

/** Lightweight, interactive SVG scatter/line plot with data-space click coordinates. */
export function Plot({ xDomain, yDomain, points = [], lines = [], background, backgroundResolution = 40, onClick, width = 560, height = 380, xLabel, yLabel, children, ariaLabel }: PlotProps) {
  const m = { l: 44, r: 12, t: 12, b: 36 };
  const iw = width - m.l - m.r;
  const ih = height - m.t - m.b;
  const sx = (x: number) => m.l + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * iw;
  const sy = (y: number) => m.t + ih - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * ih;
  const cells: ReactNode[] = [];
  if (background) {
    const n = backgroundResolution;
    const cw = iw / n;
    const ch = ih / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const x = xDomain[0] + ((i + 0.5) / n) * (xDomain[1] - xDomain[0]);
        const y = yDomain[0] + ((j + 0.5) / n) * (yDomain[1] - yDomain[0]);
        cells.push(<rect key={`${i}-${j}`} x={m.l + i * cw} y={m.t + ih - (j + 1) * ch} width={cw + 0.5} height={ch + 0.5} fill={background(x, y)} />);
      }
  }
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full select-none rounded-lg bg-white text-slate-400 dark:bg-slate-950"
      role="img"
      aria-label={ariaLabel}
      onClick={(e) => {
        if (!onClick) return;
        const svg = e.currentTarget;
        const rect = svg.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * width;
        const py = ((e.clientY - rect.top) / rect.height) * height;
        if (px < m.l || px > m.l + iw || py < m.t || py > m.t + ih) return;
        onClick(xDomain[0] + ((px - m.l) / iw) * (xDomain[1] - xDomain[0]), yDomain[0] + ((m.t + ih - py) / ih) * (yDomain[1] - yDomain[0]), e);
      }}
      style={{ cursor: onClick ? 'crosshair' : 'default' }}
    >
      <defs><clipPath id="plot-clip"><rect x={m.l} y={m.t} width={iw} height={ih} /></clipPath></defs>
      {cells}
      {ticks(...xDomain).map((t) => (
        <g key={`x${t}`}>
          <line x1={sx(t)} x2={sx(t)} y1={m.t} y2={m.t + ih} stroke="currentColor" strokeOpacity={0.15} />
          <text x={sx(t)} y={height - 18} fontSize={10} textAnchor="middle" fill="currentColor">{+t.toFixed(2)}</text>
        </g>
      ))}
      {ticks(...yDomain).map((t) => (
        <g key={`y${t}`}>
          <line x1={m.l} x2={m.l + iw} y1={sy(t)} y2={sy(t)} stroke="currentColor" strokeOpacity={0.15} />
          <text x={m.l - 6} y={sy(t) + 3} fontSize={10} textAnchor="end" fill="currentColor">{+t.toFixed(2)}</text>
        </g>
      ))}
      {xLabel && <text x={m.l + iw / 2} y={height - 3} fontSize={11} textAnchor="middle" fill="currentColor">{xLabel}</text>}
      {yLabel && <text x={12} y={m.t + ih / 2} fontSize={11} textAnchor="middle" fill="currentColor" transform={`rotate(-90 12 ${m.t + ih / 2})`}>{yLabel}</text>}
      <g clipPath="url(#plot-clip)">
        {lines.map((l, i) => (
          <polyline key={i} fill="none" stroke={l.color ?? '#6366f1'} strokeWidth={l.width ?? 2} strokeDasharray={l.dash} points={l.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')} />
        ))}
        {children?.(sx, sy)}
        {points.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={p.r ?? 4} fill={p.color ?? '#6366f1'} stroke={p.stroke ?? 'white'} strokeWidth={1}>
            {p.title && <title>{p.title}</title>}
          </circle>
        ))}
      </g>
    </svg>
  );
}

export const CLASS_COLORS = ['#f43f5e', '#6366f1'];
export const CLUSTER_COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#0ea5e9', '#a855f7'];
