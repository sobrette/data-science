import { lazy, Suspense, useEffect, useState } from 'react';
import type { Data, Layout } from 'plotly.js-dist-min';

const PlotlyChart = lazy(() => import('../../visualizations/PlotlyChart'));

interface FigureJson {
  data: Data[];
  layout?: Partial<Layout> & { title?: { text?: string } | string };
}

/**
 * Renders a Plotly figure exported from Python (`fig.write_json(...)`, see scripts/render_figures.py).
 * Used by ```plotly fences in lessons: the fence body is the figure's URL under /public.
 */
export function PlotlyFigure({ src }: { src: string }) {
  const [fig, setFig] = useState<FigureJson | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const url = src.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${src}` : src;
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json: FigureJson) => !cancelled && setFig(json))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (error) return <p className="text-sm text-rose-600">Could not load figure ({error}).</p>;
  if (!fig) return <div className="my-4 h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />;
  const { template: _template, ...layout } = (fig.layout ?? {}) as Partial<Layout> & { template?: unknown };
  const title = typeof layout.title === 'string' ? layout.title : layout.title?.text;
  const height = typeof layout.height === 'number' ? layout.height : 400;
  return (
    <div className="not-prose my-5 rounded-xl border border-slate-200 p-2 dark:border-slate-700">
      <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />}>
        <PlotlyChart data={fig.data} layout={{ ...layout, margin: { l: 60, r: 20, t: title ? 50 : 20, b: 50 } }} height={height} ariaLabel={title ?? 'Interactive chart'} />
      </Suspense>
      <p className="mt-1 text-center text-xs text-slate-500">Interactive: hover for values, drag to zoom, double-click to reset.</p>
    </div>
  );
}
