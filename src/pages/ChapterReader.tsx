import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, ClipboardList, Clock, FlaskConical, ListTree, NotebookPen, Target } from 'lucide-react';
import { useApp } from '../state/AppState';
import { CHAPTERS, chapterById, chapterIndex } from '../curriculum/chapters';
import { phaseById } from '../curriculum/phases';
import { hasQuiz, loadLesson } from '../content/loader';
import { extractToc, wordCount } from '../lib/markdown';
import { chapterStatus, missingPrerequisites, quizStats, masteryLevel } from '../services/progress';
import { Markdown } from '../components/markdown/Markdown';
import { Badge, Button, Card, DifficultyBadge, ProgressBar, StatusBadge } from '../components/ui';
import { WIDGETS } from '../visualizations/registry';
import NotFound from './NotFound';

function useStudyTimer(chapterId: string, onMinute: (id: string) => void) {
  const ref = useRef(onMinute);
  ref.current = onMinute;
  useEffect(() => {
    let seconds = 0;
    let lastInteraction = Date.now();
    const touch = () => (lastInteraction = Date.now());
    const events = ['scroll', 'mousemove', 'keydown', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const id = window.setInterval(() => {
      // Only count time while the tab is visible and the learner interacted within the last 3 minutes.
      if (document.visibilityState !== 'visible' || Date.now() - lastInteraction > 180_000) return;
      seconds += 5;
      if (seconds >= 60) {
        seconds = 0;
        ref.current(chapterId);
      }
    }, 5000);
    return () => {
      window.clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, touch));
    };
  }, [chapterId]);
}

export default function ChapterReader() {
  const { id = '' } = useParams();
  const chapter = chapterById(id);
  const { state, actions } = useApp();
  const [md, setMd] = useState<string | null | undefined>(undefined);
  const [activeId, setActiveId] = useState<string>('');
  const [showNotes, setShowNotes] = useState(false);
  const articleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chapter) return;
    setMd(undefined);
    loadLesson(chapter.id).then(setMd);
    actions.visitChapter(chapter.id, chapter.title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter?.id]);

  useStudyTimer(id, actions.addStudyMinute);

  const toc = useMemo(() => (md ? extractToc(md) : []), [md]);

  // Reading progress + active heading.
  useEffect(() => {
    if (!md || !chapter) return;
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight * 0.6;
      const pct = total <= 0 ? 100 : ((-rect.top + window.innerHeight * 0.4) / total) * 100;
      if (pct > 0) actions.setReadPercent(chapter.id, Math.min(100, pct));
      let current = '';
      for (const t of toc) {
        const h = document.getElementById(t.id);
        if (h && h.getBoundingClientRect().top < 120) current = t.id;
      }
      setActiveId(current);
    };
    let ticking = false;
    const handler = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [md, toc, chapter, actions]);

  if (!chapter) return <NotFound />;

  const phase = phaseById(chapter.phaseId)!;
  const status = chapterStatus(state, chapter.id);
  const missing = missingPrerequisites(state, chapter);
  const idx = chapterIndex(chapter.id);
  const prev = CHAPTERS[idx - 1];
  const next = CHAPTERS[idx + 1];
  const progress = state.chapters[chapter.id];
  const stats = quizStats(state, chapter.id);
  const bookmarked = state.bookmarks.includes(chapter.id);
  const completed = !!progress?.completedAt;
  const quizAvailable = hasQuiz(chapter.id);
  const widgets = (chapter.widgets ?? []).map((w) => WIDGETS.find((x) => x.id === w)).filter(Boolean);

  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <div className="min-w-0 flex-1">
        <nav className="mb-3 flex items-center gap-1 text-xs text-slate-500" aria-label="Breadcrumb">
          <Link to="/curriculum" className="hover:text-brand-600">Curriculum</Link>
          <span>/</span>
          <span>Phase {phase.number}: {phase.title}</span>
        </nav>
        <header className="mb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{chapter.title}</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">{chapter.summary}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <DifficultyBadge difficulty={chapter.difficulty} />
            <Badge><Clock className="h-3 w-3" /> ~{chapter.estimatedMinutes} min</Badge>
            {md && <Badge>{wordCount(md).toLocaleString()} words</Badge>}
            {stats.best !== null && <Badge tone="green">Best quiz {stats.best}% · {masteryLevel(stats.best)}</Badge>}
            {chapter.optional && <Badge tone="violet">Optional specialisation</Badge>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant={completed ? 'secondary' : 'primary'} size="sm" onClick={() => actions.setCompleted(chapter.id, !completed)}>
              <CheckCircle2 className="h-4 w-4" /> {completed ? 'Completed — undo' : 'Mark as complete'}
            </Button>
            {quizAvailable && (
              <Link to={`/quiz/${chapter.id}`}><Button size="sm" variant="secondary"><ClipboardList className="h-4 w-4" /> Take quiz{stats.attempts ? ` (${stats.attempts} attempt${stats.attempts > 1 ? 's' : ''})` : ''}</Button></Link>
            )}
            <Button size="sm" variant="secondary" onClick={() => actions.toggleBookmark(chapter.id)}>
              {bookmarked ? <BookmarkCheck className="h-4 w-4 text-brand-600" /> : <Bookmark className="h-4 w-4" />} {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setShowNotes((s) => !s)}><NotebookPen className="h-4 w-4" /> {showNotes ? 'Hide notes' : 'My notes'}</Button>
          </div>
          {missing.length > 0 && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                This chapter builds on {missing.map((m, i) => (
                  <span key={m.id}>{i > 0 && (i === missing.length - 1 ? ' and ' : ', ')}<Link className="font-medium underline" to={`/chapter/${m.id}`}>{m.title}</Link></span>
                ))}, which you have not completed yet. You can keep reading — this is a recommendation, not a lock.
              </div>
            </div>
          )}
          {showNotes && (
            <Card className="mt-4 p-4">
              <label className="text-sm font-medium" htmlFor="chapter-note">Your notes for this chapter (saved automatically)</label>
              <textarea
                id="chapter-note"
                className="mt-2 h-32 w-full rounded-lg border border-slate-200 bg-white p-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                defaultValue={state.notes[chapter.id]?.text ?? ''}
                onChange={(e) => actions.setNote(chapter.id, e.target.value)}
                placeholder="Summaries, questions, gotchas you want to remember…"
              />
            </Card>
          )}
        </header>

        <Card className="mb-6 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4 text-brand-500" /> Learning objectives</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {chapter.objectives.map((o) => <li key={o}>{o}</li>)}
          </ul>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-xs font-medium text-slate-500">Syllabus topics covered ({chapter.topics.length})</summary>
            <div className="mt-2 flex flex-wrap gap-1.5">{chapter.topics.map((t) => <Badge key={t}>{t}</Badge>)}</div>
          </details>
        </Card>

        <div ref={articleRef}>
          {md === undefined && <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="h-4 animate-pulse rounded bg-slate-100 dark:bg-slate-800" style={{ width: `${90 - i * 7}%` }} />)}</div>}
          {md === null && (
            <Card className="border-amber-200 p-6 dark:border-amber-900">
              <h2 className="font-semibold">Study notes for this chapter are planned, not yet written</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                This chapter is part of the roadmap so you can see where the curriculum is going, but its full lesson has not been
                implemented yet. We deliberately do not show placeholder text as if it were a lesson. Above are the objectives and syllabus topics it will cover.
              </p>
              {widgets.length > 0 && <p className="mt-3 text-sm">You can already explore the related interactive demonstrations below.</p>}
            </Card>
          )}
          {md && <Markdown source={md} />}
        </div>

        {widgets.length > 0 && (
          <Card className="mt-8 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><FlaskConical className="h-4 w-4 text-brand-500" /> Related interactive demonstrations</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {widgets.map((w) => <Link key={w!.id} to={`/lab/${w!.id}`}><Badge tone="brand" className="px-3 py-1 text-xs">{w!.title}</Badge></Link>)}
            </div>
          </Card>
        )}

        {md && (
          <Card className="mt-8 flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-semibold">Finished reading?</div>
              <div className="text-sm text-slate-500">
                {quizAvailable ? 'Check your understanding. A score of 70% or more marks the chapter complete automatically.' : 'Mark the chapter complete to update your roadmap.'}
              </div>
            </div>
            <div className="flex gap-2">
              {!completed && <Button variant="secondary" onClick={() => actions.setCompleted(chapter.id, true)}>Mark complete</Button>}
              {quizAvailable && <Link to={`/quiz/${chapter.id}`}><Button>Take the quiz <ArrowRight className="h-4 w-4" /></Button></Link>}
            </div>
          </Card>
        )}

        <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Chapter navigation">
          {prev ? (
            <Link to={`/chapter/${prev.id}`} className="rounded-xl border border-slate-200 p-4 hover:border-brand-300 dark:border-slate-800">
              <div className="flex items-center gap-1 text-xs text-slate-500"><ArrowLeft className="h-3 w-3" /> Previous</div>
              <div className="mt-1 text-sm font-medium">{prev.title}</div>
            </Link>
          ) : <span />}
          {next && (
            <Link to={`/chapter/${next.id}`} className="rounded-xl border border-slate-200 p-4 text-right hover:border-brand-300 dark:border-slate-800">
              <div className="flex items-center justify-end gap-1 text-xs text-slate-500">Next <ArrowRight className="h-3 w-3" /></div>
              <div className="mt-1 text-sm font-medium">{next.title}</div>
            </Link>
          )}
        </nav>
      </div>

      <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-64 shrink-0 overflow-y-auto xl:block" aria-label="Table of contents">
        <div className="mb-3">
          <div className="text-xs text-slate-500">Reading progress</div>
          <ProgressBar value={progress?.readPercent ?? 0} className="mt-1" label="Reading progress" />
          <div className="mt-1 text-[11px] text-slate-400">{progress?.readPercent ?? 0}% · {progress?.minutes ?? 0} active min</div>
        </div>
        {toc.length > 0 && (
          <>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"><ListTree className="h-3.5 w-3.5" /> On this page</div>
            <ul className="space-y-0.5 border-l border-slate-200 text-sm dark:border-slate-800">
              {toc.map((t) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' });
                      history.replaceState(null, '', `#${t.id}`);
                    }}
                    className={`-ml-px block border-l py-1 text-[13px] leading-snug ${t.depth === 3 ? 'pl-6' : 'pl-3'} ${
                      activeId === t.id ? 'border-brand-500 font-medium text-brand-700 dark:text-brand-300' : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t.text}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}
