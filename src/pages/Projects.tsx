import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderGit2 } from 'lucide-react';
import { useApp } from '../state/AppState';
import { PROJECTS, type ProjectCategory } from '../content/projects';
import { Badge, Card, PageHeader, ProgressBar } from '../components/ui';
import { chapterStatus, isSatisfied } from '../services/progress';

const CATS: ('All' | ProjectCategory)[] = ['All', 'Python beginner', 'Data analysis', 'Statistics', 'Machine learning', 'Production'];

export default function Projects() {
  const { state } = useApp();
  const [cat, setCat] = useState<(typeof CATS)[number]>('All');
  const list = PROJECTS.filter((p) => cat === 'All' || p.category === cat);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="Portfolio projects" description="Guided projects from your first Python script to a deployed model. Datasets are either public (with source and licence) or clearly labelled synthetic." />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Project category">
        {CATS.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-sm ${cat === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'}`}>{c}</button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => {
          const prog = state.projects[p.id];
          const pct = prog ? (prog.milestonesDone.length / p.milestones.length) * 100 : 0;
          const ready = p.prerequisites.every((id) => isSatisfied(chapterStatus(state, id)));
          return (
            <Link key={p.id} to={`/projects/${p.id}`} className="group">
              <Card className="flex h-full flex-col p-5 transition-shadow group-hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <FolderGit2 className="h-5 w-5 text-brand-500" />
                  <div className="flex gap-1">
                    {prog?.status === 'completed' ? <Badge tone="green">Completed</Badge> : prog?.status === 'in-progress' ? <Badge tone="brand">In progress</Badge> : null}
                    <Badge tone={p.level === 'beginner' ? 'green' : p.level === 'intermediate' ? 'sky' : 'red'}>{p.level}</Badge>
                  </div>
                </div>
                <h3 className="mt-3 font-semibold group-hover:text-brand-600">{p.title}</h3>
                <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-400">{p.summary.replace(/`/g, '')}</p>
                <div className="mt-3 text-xs text-slate-500">{p.category} · {p.milestones.length} milestones · {p.solutionKind === 'full' ? 'full solution' : 'solution sketch'}</div>
                {!ready && <div className="mt-1 text-xs text-amber-600">Some prerequisites not yet completed</div>}
                {prog && <ProgressBar value={pct} className="mt-3" label={`${p.title} progress`} tone={pct === 100 ? 'green' : 'brand'} />}
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
