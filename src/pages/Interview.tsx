import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useApp } from '../state/AppState';
import { INTERVIEW } from '../content/interview';
import { Badge, Button, Card, PageHeader } from '../components/ui';
import { Markdown } from '../components/markdown/Markdown';

export default function Interview() {
  const { state, update } = useApp();
  const cats = [...new Set(INTERVIEW.map((q) => q.category))];
  const [cat, setCat] = useState<string>('all');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const mark = (id: string, v: 'practiced' | 'confident' | null) =>
    update((s) => {
      const interview = { ...s.career.interview };
      if (v) interview[id] = v;
      else delete interview[id];
      return { ...s, career: { ...s.career, interview } };
    });
  const list = INTERVIEW.filter((q) => cat === 'all' || q.category === cat);
  const confident = Object.values(state.career.interview).filter((v) => v === 'confident').length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <PageHeader title="Interview preparation" description={`Answer out loud before revealing the model answer, then rate yourself. ${confident}/${INTERVIEW.length} marked confident.`} />
      <div className="mb-4 flex flex-wrap gap-2">
        {['all', ...cats].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-sm ${cat === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>{c === 'all' ? 'All' : c}</button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((q) => {
          const st = state.career.interview[q.id];
          return (
            <Card key={q.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Badge tone="brand" className="mb-2">{q.category}</Badge>
                  <Markdown source={q.question} className="prose-p:my-1" />
                </div>
                {st && <Badge tone={st === 'confident' ? 'green' : 'amber'}>{st}</Badge>}
              </div>
              <button onClick={() => setOpen((o) => ({ ...o, [q.id]: !o[q.id] }))} className="mt-3 flex items-center gap-1 text-sm font-medium text-brand-600" aria-expanded={!!open[q.id]}>
                <ChevronDown className={`h-4 w-4 transition-transform ${open[q.id] ? 'rotate-180' : ''}`} /> {open[q.id] ? 'Hide' : 'Reveal'} model answer
              </button>
              {open[q.id] && (
                <div className="mt-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50">
                  <Markdown source={q.answer} className="prose-sm" />
                  <div className="mt-3 text-xs font-semibold uppercase text-slate-500">Likely follow-ups</div>
                  <ul className="mt-1 list-disc pl-5 text-sm">{q.followUps.map((f) => <li key={f}>{f}</li>)}</ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => mark(q.id, 'practiced')}>Practised — need more work</Button>
                    <Button size="sm" onClick={() => mark(q.id, 'confident')}>Confident</Button>
                    {st && <Button size="sm" variant="ghost" onClick={() => mark(q.id, null)}>Clear</Button>}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
