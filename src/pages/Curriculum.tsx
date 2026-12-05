import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ChevronDown, Clock, FileText, Search } from 'lucide-react';
import { useApp } from '../state/AppState';
import { CHAPTERS, chapterById } from '../curriculum/chapters';
import { PHASES } from '../curriculum/phases';
import { chapterStatus, missingPrerequisites, phaseProgress, quizStats } from '../services/progress';
import { Badge, Card, DifficultyBadge, PageHeader, ProgressBar, STATUS_META, StatusBadge } from '../components/ui';
import type { ChapterStatus, Difficulty } from '../types';

type StatusFilter = 'all' | ChapterStatus | 'bookmarked';

export default function Curriculum() {
  const { state, actions } = useApp();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [difficulty, setDifficulty] = useState<'all' | Difficulty>('all');
  const [contentOnly, setContentOnly] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return CHAPTERS.filter((c) => {
      if (needle && ![c.title, c.summary, ...c.topics].some((t) => t.toLowerCase().includes(needle))) return false;
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      if (contentOnly && c.status !== 'complete') return false;
      if (status === 'bookmarked') return state.bookmarks.includes(c.id);
      if (status !== 'all' && chapterStatus(state, c.id) !== status) return false;
      return true;
    });
  }, [q, status, difficulty, contentOnly, state]);

  const written = CHAPTERS.filter((c) => c.status === 'complete').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Curriculum"
        description={`${CHAPTERS.length} chapters across ${PHASES.length} phases. ${written} chapters have full study notes and quizzes; the rest are clearly marked as outlines (planned content). Every chapter is always accessible — prerequisites are guidance, never locks.`}
      />
      <Card className="mb-6 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title or topic…" aria-label="Filter chapters" className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <select aria-label="Status filter" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="all">All statuses</option>
            {(Object.keys(STATUS_META) as ChapterStatus[]).map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
            <option value="bookmarked">Bookmarked</option>
          </select>
          <select aria-label="Difficulty filter" value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'all' | Difficulty)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="all">All difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={contentOnly} onChange={(e) => setContentOnly(e.target.checked)} className="rounded accent-brand-600" />
            Full notes only
          </label>
        </div>
      </Card>

      <div className="space-y-4">
        {PHASES.map((phase) => {
          const chapters = filtered.filter((c) => c.phaseId === phase.id);
          if (!chapters.length) return null;
          const prog = phaseProgress(state, phase.id);
          const isCollapsed = collapsed[phase.id];
          return (
            <Card key={phase.id} as="section">
              <button
                className="flex w-full items-center gap-4 px-5 py-4 text-left"
                onClick={() => setCollapsed((c) => ({ ...c, [phase.id]: !c[phase.id] }))}
                aria-expanded={!isCollapsed}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">{phase.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{phase.title}</span>
                    {phase.track === 'specialization' && <Badge tone="violet">Optional specialisation</Badge>}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">{phase.description}</span>
                </span>
                <span className="hidden w-32 shrink-0 sm:block">
                  <span className="block text-right text-xs text-slate-500">{prog.done}/{prog.total} done</span>
                  <ProgressBar value={prog.percent} className="mt-1" label={`${phase.title} progress`} />
                </span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
              </button>
              {!isCollapsed && (
                <ul className="divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                  {chapters.map((c) => {
                    const st = chapterStatus(state, c.id);
                    const missing = missingPrerequisites(state, c);
                    const qs = quizStats(state, c.id);
                    const bookmarked = state.bookmarks.includes(c.id);
                    return (
                      <li key={c.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link to={`/chapter/${c.id}`} className="font-medium text-slate-900 hover:text-brand-600 dark:text-slate-100">{c.title}</Link>
                            {c.status === 'complete' ? <Badge tone="brand"><FileText className="h-3 w-3" /> Full notes + quiz</Badge> : <Badge tone="amber">Planned · outline only</Badge>}
                          </div>
                          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{c.summary}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <StatusBadge status={st} />
                            <DifficultyBadge difficulty={c.difficulty} />
                            <Badge><Clock className="h-3 w-3" /> {c.estimatedMinutes} min</Badge>
                            {qs.best !== null && <Badge tone="green">Best quiz {qs.best}%</Badge>}
                            {c.prerequisites.length > 0 && (
                              <span className="text-[11px] text-slate-500">
                                Requires:{' '}
                                {c.prerequisites.map((p, i) => (
                                  <span key={p}>
                                    {i > 0 && ', '}
                                    <Link to={`/chapter/${p}`} className={missing.some((m) => m.id === p) ? 'text-amber-600 underline decoration-dotted' : 'text-emerald-600'}>
                                      {chapterById(p)?.title}
                                    </Link>
                                  </span>
                                ))}
                              </span>
                            )}
                          </div>
                        </div>
                        <button onClick={() => actions.toggleBookmark(c.id)} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark chapter'} aria-pressed={bookmarked} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800">
                          {bookmarked ? <BookmarkCheck className="h-4 w-4 text-brand-600" /> : <Bookmark className="h-4 w-4" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          );
        })}
        {filtered.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No chapters match these filters.</p>}
      </div>
    </div>
  );
}
