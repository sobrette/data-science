import { Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FlaskConical } from 'lucide-react';
import { WIDGETS, widgetById } from '../visualizations/registry';
import { Card, PageHeader } from '../components/ui';
import { CHAPTERS } from '../curriculum/chapters';

export default function Lab() {
  const { widget } = useParams();
  const w = widget ? widgetById(widget) : undefined;
  if (w) {
    const C = w.component;
    const related = CHAPTERS.filter((c) => c.widgets?.includes(w.id));
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Link to="/lab" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> All demonstrations</Link>
        <h1 className="sr-only">{w.title}</h1>
        <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />}>
          <C />
        </Suspense>
        {related.length > 0 && (
          <p className="text-sm text-slate-500">Taught in: {related.map((c, i) => <span key={c.id}>{i > 0 && ', '}<Link className="text-brand-600" to={`/chapter/${c.id}`}>{c.title}</Link></span>)}</p>
        )}
      </div>
    );
  }
  const cats = [...new Set(WIDGETS.map((x) => x.category))];
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader title="Data Science Lab" description="Interactive demonstrations. Every number is calculated live in your browser from the inputs you choose — nothing is pre-baked." />
      {cats.map((cat) => (
        <section key={cat} className="mb-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{cat}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WIDGETS.filter((x) => x.category === cat).map((x) => (
              <Link key={x.id} to={`/lab/${x.id}`}>
                <Card className="h-full p-4 transition-colors hover:border-brand-300">
                  <FlaskConical className="h-5 w-5 text-brand-500" />
                  <div className="mt-2 font-medium">{x.title}</div>
                  <div className="mt-0.5 text-sm text-slate-500">{x.description}</div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
