import { normalSampler, seededRandom } from '../lib/stats';
import type { LabeledPoint, Point } from '../lib/ml';

export function linearData(n: number, slope: number, intercept: number, noise: number, seed: number): Point[] {
  const r = seededRandom(seed);
  const z = normalSampler(r);
  return Array.from({ length: n }, () => {
    const x = r() * 10;
    return { x, y: intercept + slope * x + z(0, noise) };
  });
}

export function blobs2(n: number, separation: number, seed: number): LabeledPoint[] {
  const r = seededRandom(seed);
  const z = normalSampler(r);
  return Array.from({ length: n }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    const c = label ? separation / 2 : -separation / 2;
    return { x: z(c, 1), y: z(c * 0.6, 1), label };
  });
}

export function shapes(kind: 'xor' | 'circles' | 'moons', n: number, seed: number, noise = 0.15): LabeledPoint[] {
  const r = seededRandom(seed);
  const z = normalSampler(r);
  return Array.from({ length: n }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    if (kind === 'xor') {
      const x = r() * 2 - 1;
      const y = r() * 2 - 1;
      return { x: x * 2, y: y * 2, label: (x * y > 0 ? 1 : 0) as 0 | 1 };
    }
    if (kind === 'circles') {
      const a = r() * 2 * Math.PI;
      const rad = label ? 0.6 : 1.6;
      return { x: rad * Math.cos(a) + z(0, noise), y: rad * Math.sin(a) + z(0, noise), label };
    }
    const t = r() * Math.PI;
    return label
      ? { x: 1 - Math.cos(t) - 0.5 + z(0, noise), y: 0.5 - Math.sin(t) + z(0, noise) - 0.25, label }
      : { x: Math.cos(t) - 0.5 + z(0, noise), y: Math.sin(t) + z(0, noise) - 0.25, label };
  });
}

export function clusters(k: number, perCluster: number, spread: number, seed: number): Point[] {
  const r = seededRandom(seed);
  const z = normalSampler(r);
  const centres = Array.from({ length: k }, () => ({ x: r() * 8 + 1, y: r() * 8 + 1 }));
  return centres.flatMap((c) => Array.from({ length: perCluster }, () => ({ x: z(c.x, spread), y: z(c.y, spread) })));
}

/** Blend two hex colours for probability backgrounds. */
export function probColor(p: number) {
  const a = [244, 63, 94];
  const b = [99, 102, 241];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * p));
  return `rgba(${c[0]},${c[1]},${c[2]},0.22)`;
}
