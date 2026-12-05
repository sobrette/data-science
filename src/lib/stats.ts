/* Numerical routines used by the interactive demonstrations. Everything here is computed, never hard-coded. */
import { seededRandom } from '../services/quiz';

export { seededRandom };

export function normalSampler(rand: () => number) {
  let spare: number | null = null;
  return (mean = 0, sd = 1) => {
    if (spare !== null) {
      const s = spare;
      spare = null;
      return mean + sd * s;
    }
    let u = 0;
    let v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    const mag = Math.sqrt(-2 * Math.log(u));
    spare = mag * Math.sin(2 * Math.PI * v);
    return mean + sd * mag * Math.cos(2 * Math.PI * v);
  };
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs: number[]) => (xs.length ? sum(xs) / xs.length : NaN);
export function variance(xs: number[], ddof = 1) {
  const m = mean(xs);
  return sum(xs.map((x) => (x - m) ** 2)) / (xs.length - ddof);
}
export const std = (xs: number[], ddof = 1) => Math.sqrt(variance(xs, ddof));

/** Linear-interpolated quantile (same as NumPy's default "linear" method). */
export function quantile(xs: number[], q: number) {
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

/** erf via Abramowitz & Stegun 7.1.26 (max abs error 1.5e-7). */
export function erf(x: number) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

export const normalPdf = (x: number, mu = 0, sigma = 1) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));
export const normalCdf = (x: number, mu = 0, sigma = 1) => 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));

/** Lanczos approximation of ln Γ(x). */
export function logGamma(x: number): number {
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

export const logChoose = (n: number, k: number) => logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
export const binomialPmf = (k: number, n: number, p: number) =>
  k < 0 || k > n ? 0 : p === 0 ? (k === 0 ? 1 : 0) : p === 1 ? (k === n ? 1 : 0) : Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
export const poissonPmf = (k: number, lambda: number) => (k < 0 ? 0 : Math.exp(k * Math.log(lambda) - lambda - logGamma(k + 1)));
export const exponentialPdf = (x: number, lambda: number) => (x < 0 ? 0 : lambda * Math.exp(-lambda * x));
export const uniformPdf = (x: number, a: number, b: number) => (x >= a && x <= b ? 1 / (b - a) : 0);

/** Continued fraction for the regularised incomplete beta function (Numerical Recipes betacf). */
function betacf(a: number, b: number, x: number) {
  const MAXIT = 200;
  const EPS = 3e-14;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

export function regularizedBeta(x: number, a: number, b: number) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/** CDF of Student's t distribution with `df` degrees of freedom. */
export function tCdf(t: number, df: number) {
  const x = df / (df + t * t);
  const tail = 0.5 * regularizedBeta(x, df / 2, 0.5);
  return t >= 0 ? 1 - tail : tail;
}

export const tPdf = (t: number, df: number) =>
  Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - ((df + 1) / 2) * Math.log(1 + (t * t) / df));

/** Inverse CDF by bisection — accurate to ~1e-10, plenty for teaching. */
export function invert(cdf: (x: number) => number, p: number, lo = -50, hi = 50) {
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (cdf(mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
export const tQuantile = (p: number, df: number) => invert((x) => tCdf(x, df), p);
export const normalQuantile = (p: number) => invert((x) => normalCdf(x), p);

export interface TTestResult {
  t: number;
  df: number;
  p: number;
  meanDiff: number;
  se: number;
  ci: [number, number];
}

/** Welch's two-sample t-test (two-sided), as in scipy.stats.ttest_ind(equal_var=False). */
export function welchTTest(a: number[], b: number[], alpha = 0.05): TTestResult {
  const va = variance(a);
  const vb = variance(b);
  const na = a.length;
  const nb = b.length;
  const se = Math.sqrt(va / na + vb / nb);
  const meanDiff = mean(b) - mean(a);
  const t = meanDiff / se;
  const df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1));
  const p = 2 * (1 - tCdf(Math.abs(t), df));
  const crit = tQuantile(1 - alpha / 2, df);
  return { t, df, p, meanDiff, se, ci: [meanDiff - crit * se, meanDiff + crit * se] };
}

export function histogram(xs: number[], bins: number, min?: number, max?: number) {
  const lo = min ?? Math.min(...xs);
  const hi = max ?? Math.max(...xs);
  const width = (hi - lo) / bins || 1;
  const counts = new Array(bins).fill(0);
  for (const x of xs) {
    let i = Math.floor((x - lo) / width);
    if (i === bins) i = bins - 1;
    if (i >= 0 && i < bins) counts[i] += 1;
  }
  return counts.map((c, i) => ({ x0: lo + i * width, x1: lo + (i + 1) * width, mid: lo + (i + 0.5) * width, count: c }));
}

export function pearson(xs: number[], ys: number[]) {
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < xs.length; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}
