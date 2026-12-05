import { useEffect, useRef } from 'react';
import type { Data, Layout } from 'plotly.js-dist-min';

/** Thin wrapper around Plotly.js (loaded lazily in its own chunk). */
export default function PlotlyChart({ data, layout, height = 380, ariaLabel }: { data: Data[]; layout?: Partial<Layout>; height?: number; ariaLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    const el = ref.current;
    import('plotly.js-dist-min').then((Plotly) => {
      if (disposed || !el) return;
      const dark = document.documentElement.classList.contains('dark');
      Plotly.react(
        el,
        data,
        {
          height,
          margin: { l: 50, r: 20, t: 20, b: 45 },
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(0,0,0,0)',
          font: { color: dark ? '#cbd5e1' : '#334155', size: 11 },
          ...layout,
        },
        { displaylogo: false, responsive: true },
      );
    });
    return () => {
      disposed = true;
    };
  }, [data, layout, height]);
  useEffect(() => {
    const el = ref.current;
    return () => {
      if (el) import('plotly.js-dist-min').then((P) => P.purge(el));
    };
  }, []);
  return <div ref={ref} role="img" aria-label={ariaLabel} style={{ minHeight: height }} />;
}
