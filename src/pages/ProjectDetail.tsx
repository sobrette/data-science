import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, Eye, EyeOff, Lightbulb } from 'lucide-react';
import { useApp, addHistory } from '../state/AppState';
import { projectById } from '../content/projects';
import { chapterById } from '../curriculum/chapters';
import { chapterStatus } from '../services/progress';
import { Badge, Button, Card, CardHeader, PageHeader, ProgressBar, StatusBadge } from '../components/ui';
import { Markdown } from '../components/markdown/Markdown';
import { InlineMd } from '../components/quiz/QuestionView';
import type { ProjectProgress } from '../types';
import NotFound from './NotFound';

export default function ProjectDetail() {
  const { id = '' } = useParams();
  const { state, update } = useApp();
  const [showSolution, setShowSolution] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const p = projectById(id);
  if (!p) return <NotFound />;
  const prog: ProjectProgress = state.projects[p.id] ?? { status: 'not-started', milestonesDone: [] };
  const pct = (prog.milestonesDone.length / p.milestones.length) * 100;

  const save = (next: ProjectProgress, log?: string) =>
    update((s) => {
      const out = { ...s, projects: { ...s.projects, [p.id]: next } };
      return log ? addHistory(out, { type: 'project', ref: p.id, label: log }) : out;
    });

  const toggleMilestone = (mid: string) => {
    const done = prog.milestonesDone.includes(mid) ? prog.milestonesDone.filter((m) => m !== mid) : [...prog.milestonesDone, mid];
    const now = new Date().toISOString();
    const all = done.length === p.milestones.length;
    save({
      ...prog,
      milestonesDone: done,
      startedAt: prog.startedAt ?? now,
      status: all ? 'completed' : done.length ? 'in-progress' : 'not-started',
      completedAt: all ? prog.completedAt ?? now : undefined,
    }, all && prog.status !== 'completed' ? `Completed project: ${p.title}` : !prog.startedAt ? `Started project: ${p.title}` : undefined);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        eyebrow={<Link to="/projects" className="hover:underline">Projects</Link>}
        title={p.title}
        description={<InlineMd text={p.summary} />}
        actions={<div className="flex gap-1"><Badge tone="brand">{p.category}</Badge><Badge>{p.level}</Badge></div>}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Milestones" subtitle={`${prog.milestonesDone.length}/${p.milestones.length} done`} />
            <div className="px-5 pt-3"><ProgressBar value={pct} tone={pct === 100 ? 'green' : 'brand'} label="Project progress" /></div>
            <ol className="space-y-1 p-3">
              {p.milestones.map((m, i) => {
                const done = prog.milestonesDone.includes(m.id);
                return (
                  <li key={m.id}>
                    <button onClick={() => toggleMilestone(m.id)} aria-pressed={done} className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {done ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />}
                      <span>
                        <span className={`block text-sm font-medium ${done ? 'text-slate-500 line-through' : ''}`}>{i + 1}. {m.title}</span>
                        <span className="text-sm text-slate-600 dark:text-slate-400"><InlineMd text={m.guidance} /></span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </Card>
          <Card>
            <CardHeader title="Hints" icon={<Lightbulb className="h-4 w-4" />} subtitle="Reveal one at a time — try first." />
            <div className="p-5">
              <ol className="list-decimal space-y-2 pl-5 text-sm">{p.hints.slice(0, hintsShown).map((h, i) => <li key={i}><InlineMd text={h} /></li>)}</ol>
              {hintsShown < p.hints.length && <Button size="sm" variant="secondary" className="mt-3" onClick={() => setHintsShown((n) => n + 1)}>Show hint {hintsShown + 1} of {p.hints.length}</Button>}
            </div>
          </Card>
          <Card>
            <CardHeader
              title={p.solutionKind === 'full' ? 'Reference solution' : 'Solution sketch'}
              subtitle={p.solutionKind === 'full' ? 'A complete working solution. Compare after attempting it yourself.' : 'An outline with the key code — the full implementation is part of the exercise.'}
              action={<Button size="sm" variant="secondary" onClick={() => setShowSolution((v) => !v)}>{showSolution ? <><EyeOff className="h-3.5 w-3.5" /> Hide</> : <><Eye className="h-3.5 w-3.5" /> Reveal</>}</Button>}
            />
            {showSolution && <div className="p-5"><Markdown source={p.solution} /></div>}
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title="Objectives" />
            <ul className="list-disc space-y-1 p-5 pl-9 text-sm">{p.objectives.map((o) => <li key={o}><InlineMd text={o} /></li>)}</ul>
          </Card>
          <Card>
            <CardHeader title="Prerequisites" />
            <ul className="space-y-2 p-4">
              {p.prerequisites.map((cid) => (
                <li key={cid} className="flex items-center justify-between gap-2 text-sm">
                  <Link to={`/chapter/${cid}`} className="truncate hover:text-brand-600">{chapterById(cid)?.title ?? cid}</Link>
                  <StatusBadge status={chapterStatus(state, cid)} />
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Dataset" />
            <div className="p-5 text-sm"><div className="font-medium">{p.dataset.name}</div><p className="mt-1 text-slate-600 dark:text-slate-400"><InlineMd text={p.dataset.details} /></p></div>
          </Card>
          <Card>
            <CardHeader title="Skills practised" />
            <div className="flex flex-wrap gap-1.5 p-4">{p.skills.map((s) => <Badge key={s}>{s}</Badge>)}</div>
          </Card>
          <Card>
            <CardHeader title="Evaluation criteria" />
            <ul className="list-disc space-y-1 p-5 pl-9 text-sm">{p.evaluation.map((o) => <li key={o}><InlineMd text={o} /></li>)}</ul>
          </Card>
          <Card>
            <CardHeader title="Portfolio guidance" />
            <ul className="list-disc space-y-1 p-5 pl-9 text-sm">{p.portfolio.map((o) => <li key={o}><InlineMd text={o} /></li>)}</ul>
            <div className="px-5 pb-5">
              <label className="text-xs font-medium text-slate-500">Repository URL
                <input value={prog.repoUrl ?? ''} onChange={(e) => save({ ...prog, repoUrl: e.target.value })} placeholder="https://github.com/you/project" className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
