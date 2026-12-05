import { describe, expect, it } from 'vitest';
import { mean, normalCdf, normalQuantile, pearson, quantile, std, tCdf, variance, welchTTest } from './stats';
import { confusion, gini, olsFit, sigmoid } from './ml';
import { extractToc, slugFor } from './markdown';
import { sliceIndices } from '../visualizations/pySlice';
import { broadcastShapes } from '../visualizations/BroadcastingWidget';

describe('stats', () => {
  const data = [2, 4, 4, 4, 5, 5, 7, 9];

  it('matches NumPy / statistics conventions for ddof', () => {
    expect(mean(data)).toBe(5);
    expect(std(data, 0)).toBe(2); // np.std(data)
    expect(std(data)).toBeCloseTo(2.1381, 4); // statistics.stdev(data)
    expect(variance([1], 1)).toBeNaN();
  });

  it('computes linear-interpolated quantiles like numpy.percentile', () => {
    expect(quantile([[4, 9, 2], [7, 1, 8]].flat(), 0.25)).toBeCloseTo(2.5);
    expect(quantile([[4, 9, 2], [7, 1, 8]].flat(), 0.75)).toBeCloseTo(7.75);
  });

  it('has accurate normal and t distributions', () => {
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 3);
    expect(normalQuantile(0.975)).toBeCloseTo(1.96, 2);
    expect(tCdf(2.228, 10)).toBeCloseTo(0.975, 3);
  });

  it('runs a Welch t-test and Pearson correlation', () => {
    const r = welchTTest([1, 2, 3, 4, 5], [3, 4, 5, 6, 7]);
    expect(r.t).toBeCloseTo(2, 6); // sign convention: mean(b) - mean(a)
    expect(r.meanDiff).toBe(2);
    expect(r.df).toBeCloseTo(8, 6);
    expect(r.p).toBeCloseTo(0.0805, 3); // scipy.stats.ttest_ind(..., equal_var=False)
    expect(pearson([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
  });
});

describe('ml', () => {
  it('fits ordinary least squares exactly on a line', () => {
    const fit = olsFit([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]);
    expect(fit.slope).toBeCloseTo(2);
    expect(fit.intercept).toBeCloseTo(1);
    expect(fit.r2).toBeCloseTo(1);
  });

  it('computes sigmoid, gini and confusion counts', () => {
    expect(sigmoid(0)).toBe(0.5);
    expect(gini(5, 5)).toBeCloseTo(0.5);
    expect(gini(10, 0)).toBe(0);
    const c = confusion([0.9, 0.4, 0.6, 0.2], [1, 1, 0, 0], 0.5);
    expect(c).toMatchObject({ tp: 1, fn: 1, fp: 1, tn: 1 });
  });
});

describe('markdown TOC', () => {
  it('skips headings inside fences and matches rehype-slug', () => {
    const md = '## What, why and how\n```python\n## not a heading\n```\n### `functools.partial`\n## Summary\n';
    const toc = extractToc(md);
    expect(toc.map((t) => t.id)).toEqual(['what-why-and-how', 'functoolspartial', 'summary']);
    expect(slugFor(md, '`functools.partial`')).toBe('functoolspartial');
    expect(slugFor(md, 'missing')).toBeNull();
  });

  it('does not treat traceback carets as fences', () => {
    const md = '```output\n    ~~~^^^\n```\n## After\n';
    expect(extractToc(md).map((t) => t.text)).toEqual(['After']);
  });
});

describe('widget logic', () => {
  it('reproduces CPython slice semantics', () => {
    const idx = (s: number | null, e: number | null, st: number | null) => sliceIndices(5, s, e, st);
    expect(idx(1, 4, null)).toEqual([1, 2, 3]);
    expect(idx(null, null, -1)).toEqual([4, 3, 2, 1, 0]);
    expect(idx(-2, null, null)).toEqual([3, 4]);
    expect(idx(10, -10, -2)).toEqual([4, 2, 0]);
    expect(() => idx(null, null, 0)).toThrow(/step cannot be zero/);
  });

  it('applies the NumPy broadcasting rules', () => {
    expect(broadcastShapes([3, 1], [1, 4]).result).toEqual([3, 4]);
    expect(broadcastShapes([3, 4], [4]).result).toEqual([3, 4]);
    expect(broadcastShapes([3, 4], [3]).ok).toBe(false);
    expect(broadcastShapes([], [2, 3]).result).toEqual([2, 3]);
  });
});
