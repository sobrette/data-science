import { Suspense, isValidElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import 'katex/dist/katex.min.css';
import { AlertTriangle, ArrowLeftRight, Cpu, Database, Info, Lightbulb } from 'lucide-react';
import { CodeBlock } from '../code/CodeBlock';
import { preprocessCallouts } from '../../lib/markdown';
import { WidgetEmbed } from '../../visualizations/WidgetEmbed';
import { PlotlyFigure } from './PlotlyFigure';

const CALLOUT_STYLE: Record<string, { cls: string; icon: ReactNode }> = {
  Note: { cls: 'border-sky-400 bg-sky-50 dark:bg-sky-950/30', icon: <Info className="h-4 w-4 text-sky-600" /> },
  Tip: { cls: 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30', icon: <Lightbulb className="h-4 w-4 text-emerald-600" /> },
  Warning: { cls: 'border-amber-400 bg-amber-50 dark:bg-amber-950/30', icon: <AlertTriangle className="h-4 w-4 text-amber-600" /> },
  'Coming from C# / JS / TS': { cls: 'border-violet-400 bg-violet-50 dark:bg-violet-950/30', icon: <ArrowLeftRight className="h-4 w-4 text-violet-600" /> },
  'Under the hood': { cls: 'border-slate-400 bg-slate-50 dark:bg-slate-800/40', icon: <Cpu className="h-4 w-4 text-slate-500" /> },
  'Data Science connection': { cls: 'border-brand-400 bg-brand-50 dark:bg-brand-950/40', icon: <Database className="h-4 w-4 text-brand-600" /> },
};

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) return textOf((node.props as { children?: ReactNode }).children);
  return '';
}

const components: Components = {
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const match = /language-([\w-]+)/.exec(className ?? '');
    const raw = String(children ?? '').replace(/\n$/, '');
    if (!match) {
      return <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-700 before:content-none after:content-none dark:bg-slate-800 dark:text-brand-300">{children}</code>;
    }
    const lang = match[1];
    if (lang === 'widget') {
      return (
        <Suspense fallback={<div className="my-4 h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />}>
          <WidgetEmbed name={raw.trim()} />
        </Suspense>
      );
    }
    if (lang === 'plotly') return <PlotlyFigure src={raw.trim()} />;
    return <CodeBlock code={raw} lang={lang === 'text' ? 'plaintext' : lang} />;
  },
  blockquote: ({ children }) => {
    const label = Object.keys(CALLOUT_STYLE).find((k) => textOf(children).trim().startsWith(k));
    const style = label ? CALLOUT_STYLE[label] : null;
    return (
      <blockquote className={`not-italic ${style ? `rounded-r-lg border-l-4 px-4 py-1 ${style.cls}` : ''}`}>
        {style && <span className="float-left mr-2 mt-[1.15em]">{style.icon}</span>}
        {children}
      </blockquote>
    );
  },
  table: ({ children }) => (
    <div className="not-prose my-5 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
      <table className="w-full text-left text-sm [&_td]:border-t [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-2 dark:[&_td]:border-slate-700 [&_th]:bg-slate-50 [&_th]:px-3 [&_th]:py-2 [&_th]:font-semibold dark:[&_th]:bg-slate-800 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em] dark:[&_code]:bg-slate-800">
        {children}
      </table>
    </div>
  ),
  // Lesson figures are generated from the lesson code (scripts/render_figures.py) and stored in /public.
  // Rendered as spans because Markdown puts images inside <p>; white card so charts stay legible in dark mode.
  img: ({ src, alt }) => {
    const url = src?.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${src}` : src;
    return (
      <span className="not-prose my-5 block">
        <img src={url} alt={alt ?? ''} loading="lazy" className="mx-auto block max-h-[480px] w-auto max-w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700" />
        {alt && <span className="mt-2 block text-center text-xs text-slate-500 dark:text-slate-400">{alt}</span>}
      </span>
    );
  },
  a: ({ href, children }) => (
    <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
      {children}
    </a>
  ),
};

export function Markdown({ source, className = '' }: { source: string; className?: string }) {
  return (
    <div className={`prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-a:text-brand-600 dark:prose-a:text-brand-400 prose-blockquote:font-normal ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeSlug, rehypeKatex]} components={components}>
        {preprocessCallouts(source)}
      </ReactMarkdown>
    </div>
  );
}
