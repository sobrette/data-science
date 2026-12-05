import { Link, useParams } from 'react-router-dom';
import { Library } from 'lucide-react';
import { REFERENCES, referenceById } from '../content/reference';
import { Card, PageHeader } from '../components/ui';
import { Markdown } from '../components/markdown/Markdown';

export default function Reference() {
  const { id } = useParams();
  const doc = id ? referenceById(id) : undefined;
  const cats = [...new Set(REFERENCES.map((r) => r.category))];
  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
      <aside className="hidden w-60 shrink-0 lg:block" aria-label="Reference documents">
        <div className="sticky top-20 space-y-4">
          {cats.map((c) => (
            <div key={c}>
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{c}</div>
              {REFERENCES.filter((r) => r.category === c).map((r) => (
                <Link key={r.id} to={`/reference/${r.id}`} className={`block rounded-md px-2 py-1.5 text-sm ${r.id === id ? 'bg-brand-50 font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>{r.title}</Link>
              ))}
            </div>
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        {doc ? (
          <>
            <PageHeader eyebrow={doc.category} title={doc.title} />
            <Markdown source={doc.content} />
          </>
        ) : (
          <>
            <PageHeader title="Reference library" description="Cheat sheets, selection guides and a glossary for quick lookup while you work." />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {REFERENCES.map((r) => (
                <Link key={r.id} to={`/reference/${r.id}`}>
                  <Card className="h-full p-4 hover:border-brand-300">
                    <Library className="h-5 w-5 text-brand-500" />
                    <div className="mt-2 font-medium">{r.title}</div>
                    <div className="text-xs text-slate-500">{r.category}</div>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
