/* Small, transparent ML implementations for the interactive demos. */
import { mean } from './stats';

export type Point = { x: number; y: number };
export type LabeledPoint = Point & { label: 0 | 1 };

// ── Linear regression ──────────────────────────────────────────────────
export function olsFit(points: Point[]) {
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  let sxy = 0;
  let sxx = 0;
  for (const p of points) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const slope = sxx === 0 ? 0 : sxy / sxx;
  const intercept = my - slope * mx;
  const pred = points.map((p) => intercept + slope * p.x);
  const ssRes = points.reduce((a, p, i) => a + (p.y - pred[i]) ** 2, 0);
  const ssTot = points.reduce((a, p) => a + (p.y - my) ** 2, 0);
  const mse = ssRes / points.length;
  return { slope, intercept, r2: ssTot === 0 ? 1 : 1 - ssRes / ssTot, mse, rmse: Math.sqrt(mse), mae: points.reduce((a, p, i) => a + Math.abs(p.y - pred[i]), 0) / points.length };
}

export const mseLoss = (points: Point[], w: number, b: number) => points.reduce((a, p) => a + (w * p.x + b - p.y) ** 2, 0) / points.length;

/** One batch gradient-descent step on MSE for y ≈ w·x + b. */
export function gdStep(points: Point[], w: number, b: number, lr: number) {
  const n = points.length;
  let dw = 0;
  let db = 0;
  for (const p of points) {
    const err = w * p.x + b - p.y;
    dw += (2 / n) * err * p.x;
    db += (2 / n) * err;
  }
  return { w: w - lr * dw, b: b - lr * db, dw, db };
}

// ── Logistic regression ────────────────────────────────────────────────
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function trainLogistic(points: LabeledPoint[], { lr = 0.5, epochs = 500, l2 = 0 } = {}) {
  let w1 = 0;
  let w2 = 0;
  let b = 0;
  const n = points.length;
  const losses: number[] = [];
  for (let e = 0; e < epochs; e++) {
    let g1 = 0;
    let g2 = 0;
    let gb = 0;
    let loss = 0;
    for (const p of points) {
      const pr = sigmoid(w1 * p.x + w2 * p.y + b);
      const err = pr - p.label;
      g1 += err * p.x;
      g2 += err * p.y;
      gb += err;
      const c = Math.min(Math.max(pr, 1e-12), 1 - 1e-12);
      loss += -(p.label * Math.log(c) + (1 - p.label) * Math.log(1 - c));
    }
    w1 -= lr * (g1 / n + l2 * w1);
    w2 -= lr * (g2 / n + l2 * w2);
    b -= lr * (gb / n);
    if (e % 10 === 0 || e === epochs - 1) losses.push(loss / n);
  }
  return { w1, w2, b, losses, predict: (x: number, y: number) => sigmoid(w1 * x + w2 * y + b) };
}

// ── Classification metrics ─────────────────────────────────────────────
export function confusion(scores: number[], labels: number[], threshold: number) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  scores.forEach((s, i) => {
    const pred = s >= threshold ? 1 : 0;
    if (pred === 1 && labels[i] === 1) tp++;
    else if (pred === 1) fp++;
    else if (labels[i] === 0) tn++;
    else fn++;
  });
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  return {
    tp, fp, tn, fn,
    accuracy: (tp + tn) / scores.length,
    precision,
    recall,
    specificity: tn + fp ? tn / (tn + fp) : 0,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
    fpr: tn + fp ? fp / (tn + fp) : 0,
  };
}

export function rocCurve(scores: number[], labels: number[]) {
  const thresholds = [Infinity, ...[...new Set(scores)].sort((a, b) => b - a), -Infinity];
  const pts = thresholds.map((t) => {
    const c = confusion(scores, labels, t);
    return { threshold: t, fpr: c.fpr, tpr: c.recall, precision: c.precision };
  });
  let auc = 0;
  for (let i = 1; i < pts.length; i++) auc += ((pts[i].fpr - pts[i - 1].fpr) * (pts[i].tpr + pts[i - 1].tpr)) / 2;
  return { points: pts, auc };
}

// ── Decision tree (CART, Gini) ─────────────────────────────────────────
export type TreeNode =
  | { leaf: true; prediction: 0 | 1; counts: [number, number]; depth: number }
  | { leaf: false; feature: 'x' | 'y'; threshold: number; gini: number; counts: [number, number]; left: TreeNode; right: TreeNode; depth: number };

export const gini = (c0: number, c1: number) => {
  const n = c0 + c1;
  if (!n) return 0;
  const p0 = c0 / n;
  const p1 = c1 / n;
  return 1 - p0 * p0 - p1 * p1;
};

export function buildTree(points: LabeledPoint[], maxDepth: number, minSamples = 2, depth = 0): TreeNode {
  const c1 = points.filter((p) => p.label === 1).length;
  const c0 = points.length - c1;
  const counts: [number, number] = [c0, c1];
  const prediction: 0 | 1 = c1 > c0 ? 1 : 0;
  if (depth >= maxDepth || points.length < minSamples || c0 === 0 || c1 === 0) return { leaf: true, prediction, counts, depth };
  let best: { feature: 'x' | 'y'; threshold: number; score: number } | null = null;
  for (const feature of ['x', 'y'] as const) {
    const sorted = [...points].sort((a, b) => a[feature] - b[feature]);
    let l0 = 0, l1 = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i].label === 1) l1++;
      else l0++;
      if (sorted[i][feature] === sorted[i + 1][feature]) continue;
      const nl = i + 1;
      const nr = sorted.length - nl;
      const score = (nl * gini(l0, l1) + nr * gini(c0 - l0, c1 - l1)) / sorted.length;
      if (!best || score < best.score) best = { feature, threshold: (sorted[i][feature] + sorted[i + 1][feature]) / 2, score };
    }
  }
  if (!best || best.score >= gini(c0, c1)) return { leaf: true, prediction, counts, depth };
  const b = best;
  return {
    leaf: false,
    feature: b.feature,
    threshold: b.threshold,
    gini: gini(c0, c1),
    counts,
    depth,
    left: buildTree(points.filter((p) => p[b.feature] <= b.threshold), maxDepth, minSamples, depth + 1),
    right: buildTree(points.filter((p) => p[b.feature] > b.threshold), maxDepth, minSamples, depth + 1),
  };
}

export function treePredict(node: TreeNode, p: Point): 0 | 1 {
  while (!node.leaf) node = p[node.feature] <= node.threshold ? node.left : node.right;
  return node.prediction;
}

// ── K-means ───────────────────────────────────────────────────────────
export const dist2 = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

export function assign(points: Point[], centroids: Point[]) {
  return points.map((p) => {
    let best = 0;
    for (let k = 1; k < centroids.length; k++) if (dist2(p, centroids[k]) < dist2(p, centroids[best])) best = k;
    return best;
  });
}

export function updateCentroids(points: Point[], labels: number[], centroids: Point[]) {
  return centroids.map((c, k) => {
    const members = points.filter((_, i) => labels[i] === k);
    return members.length ? { x: mean(members.map((m) => m.x)), y: mean(members.map((m) => m.y)) } : c;
  });
}

export const inertia = (points: Point[], labels: number[], centroids: Point[]) => points.reduce((a, p, i) => a + dist2(p, centroids[labels[i]]), 0);

// ── PCA (2-D, closed form) ────────────────────────────────────────────
export function pca2d(points: Point[]) {
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  const n = points.length - 1;
  let sxx = 0, syy = 0, sxy = 0;
  for (const p of points) {
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
    sxy += (p.x - mx) * (p.y - my);
  }
  sxx /= n; syy /= n; sxy /= n;
  const tr = sxx + syy;
  const det = sxx * syy - sxy * sxy;
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  const vec = (l: number): Point => {
    let v: Point = Math.abs(sxy) > 1e-12 ? { x: l - syy, y: sxy } : sxx >= syy ? { x: l === l1 ? 1 : 0, y: l === l1 ? 0 : 1 } : { x: l === l1 ? 0 : 1, y: l === l1 ? 1 : 0 };
    const norm = Math.hypot(v.x, v.y) || 1;
    v = { x: v.x / norm, y: v.y / norm };
    return v;
  };
  return { mean: { x: mx, y: my }, cov: [[sxx, sxy], [sxy, syy]], eigenvalues: [l1, l2], components: [vec(l1), vec(l2)], explained: [l1 / tr, l2 / tr] };
}

// ── Tiny neural network (2 → H → 1, tanh hidden, sigmoid output) ───────
export interface MLP { W1: number[][]; b1: number[]; W2: number[]; b2: number }

export function initMLP(hidden: number, rand: () => number): MLP {
  const s = 1;
  return {
    W1: Array.from({ length: hidden }, () => [(rand() * 2 - 1) * s, (rand() * 2 - 1) * s]),
    b1: Array.from({ length: hidden }, () => (rand() * 2 - 1) * 0.5),
    W2: Array.from({ length: hidden }, () => (rand() * 2 - 1) * s),
    b2: 0,
  };
}

export function mlpForward(net: MLP, x: number, y: number) {
  const h = net.W1.map((w, j) => Math.tanh(w[0] * x + w[1] * y + net.b1[j]));
  const out = sigmoid(h.reduce((a, hj, j) => a + hj * net.W2[j], net.b2));
  return { h, out };
}

/** One epoch of full-batch backpropagation on binary cross-entropy. Returns the mean loss before the update. */
export function mlpTrainEpoch(net: MLP, data: LabeledPoint[], lr: number): number {
  const H = net.W2.length;
  const gW1 = Array.from({ length: H }, () => [0, 0]);
  const gb1 = new Array(H).fill(0);
  const gW2 = new Array(H).fill(0);
  let gb2 = 0;
  let loss = 0;
  for (const p of data) {
    const { h, out } = mlpForward(net, p.x, p.y);
    const c = Math.min(Math.max(out, 1e-12), 1 - 1e-12);
    loss += -(p.label * Math.log(c) + (1 - p.label) * Math.log(1 - c));
    const dOut = out - p.label; // dL/dz for sigmoid + BCE
    for (let j = 0; j < H; j++) {
      gW2[j] += dOut * h[j];
      const dh = dOut * net.W2[j] * (1 - h[j] * h[j]); // tanh'
      gW1[j][0] += dh * p.x;
      gW1[j][1] += dh * p.y;
      gb1[j] += dh;
    }
    gb2 += dOut;
  }
  const n = data.length;
  for (let j = 0; j < H; j++) {
    net.W2[j] -= (lr * gW2[j]) / n;
    net.W1[j][0] -= (lr * gW1[j][0]) / n;
    net.W1[j][1] -= (lr * gW1[j][1]) / n;
    net.b1[j] -= (lr * gb1[j]) / n;
  }
  net.b2 -= (lr * gb2) / n;
  return loss / n;
}

// ── Time series ───────────────────────────────────────────────────────
/** Centred moving average (period must be odd or handled as 2×m MA for even periods, like classical decomposition). */
export function centredMovingAverage(xs: number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(xs.length).fill(null);
  const half = Math.floor(period / 2);
  for (let i = half; i < xs.length - half; i++) {
    if (period % 2 === 1) {
      out[i] = mean(xs.slice(i - half, i + half + 1));
    } else {
      // 2×period MA: average of two adjacent period-length windows.
      const a = mean(xs.slice(i - half, i + half));
      const b = mean(xs.slice(i - half + 1, i + half + 1));
      out[i] = (a + b) / 2;
    }
  }
  return out;
}

/** Classical additive decomposition: trend (centred MA), seasonal (mean detrended value per position), residual. */
export function decomposeAdditive(xs: number[], period: number) {
  const trend = centredMovingAverage(xs, period);
  const buckets: number[][] = Array.from({ length: period }, () => []);
  xs.forEach((x, i) => {
    if (trend[i] !== null) buckets[i % period].push(x - (trend[i] as number));
  });
  const raw = buckets.map((b) => (b.length ? mean(b) : 0));
  const adj = mean(raw);
  const seasonalPattern = raw.map((s) => s - adj);
  const seasonal = xs.map((_, i) => seasonalPattern[i % period]);
  const resid = xs.map((x, i) => (trend[i] === null ? null : x - (trend[i] as number) - seasonal[i]));
  return { trend, seasonal, resid, seasonalPattern };
}
