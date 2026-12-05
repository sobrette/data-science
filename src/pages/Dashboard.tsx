import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, Briefcase, CheckCircle2, Clock, Flame, Map, PlayCircle, RotateCcw, Sparkles, Target, TrendingDown, TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../state/AppState';
import { Badge, Button, Card, CardHeader, EmptyState, ProgressBar, Stat, StatusBadge } from '../components/ui';
import { CHAPTERS } from '../curriculum/chapters';
import { PHASES } from '../curriculum/phases';
import { chapterScoreRanking, chapterStatus, domainProficiency, masteryLevel, overallProgress, phaseProgress } from '../services/progress';
import { recommendNext, upcomingPath } from '../services/recommendation';
import { chaptersCompletedThisWeek, currentStreak } from '../services/activity';
import { toDateKey } from '../services/spacedRepetition';
import { PROJECTS } from '../content/projects';
import { DOMAIN_LABELS, type Domain } from '../types';

const DASH_DOMAINS: { domain: Domain; label: string }[] = [
  { domain: 'python', label: 'Python' },
  { domain: 'data-analysis', label: 'Data Science' },
  { domain: 'math', label: 'Mathematics' },
  { domain: 'statistics', label: 'Statistics' },
  { domain: 'ml', label: 'Machine Learning' },
];

export default function Dashboard() {
  const { state } = useApp();
  const overall = overallProgress(state);
  const rec = recommendNext(state);
  const upcoming = upcomingPath(state, 6);
  const streak = currentStreak(state.activity);
  const today = state.activity[toDateKey(new Date())]?.minutes ?? 0;
  const weekChapters = chaptersCompletedThisWeek(state);
  const { strongest, weakest } = chapterScoreRanking(state);
  const attempts = state.quizAttempts;
  const avgQuiz = attempts.length ? Math.round(attempts.reduce((a, b) => a + b.score, 0) / attempts.length) : null;
  const projectsDone = Object.values(state.projects).filter((p) => p.status === 'completed').length;
  const projectsActive = Object.values(state.projects).filter((p) => p.status === 'in-progress').length;
  const recent = state.history.filter((h) => h.type === 'chapter').slice(0, 5);
  const phaseData = PHASES.filter((p) => p.track === 'core').map((p) => ({ name: `P${p.number}`, title: p.title, percent: phaseProgress(state, p.id).percent }));
  const completedCount = CHAPTERS.filter((c) => ['completed', 'provisionally-mastered'].includes(chapterStatus(state, c.id))).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {!state.profile.onboarded && (
        <Card className="mb-6 overflow-hidden border-brand-200 bg-gradient-to-r from-brand-600 to-violet-600 text-white dark:border-brand-900">
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Welcome to Data Science Academy</h2>
              <p className="mt-1 max-w-2xl text-sm text-brand-100">
                Tell us where you are starting from. If you have never written Python, you can start at Phase 0 straight away — no test required.
              </p>
            </div>
            <Link to="/welcome"><Button variant="secondary" className="whitespace-nowrap">Get started <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </Card>
      )}

      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {state.profile.displayName ? `Welcome back, ${state.profile.displayName}` : 'Your learning dashboard'}
        </h1>
        <p className="text-sm text-slate-500">Every number on this page comes from your own activity in this browser.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400">
              <Sparkles className="h-4 w-4" /> Recommended next
            </div>
            {rec ? (
              <>
                <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{rec.chapter.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{rec.chapter.summary}</p>
                <p className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" /> <span><b>Why:</b> {rec.reason}</span>
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link to={`/chapter/${rec.chapter.id}`}>
                    <Button>
                      {rec.kind === 'revise' ? <RotateCcw className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                      {rec.kind === 'continue' ? 'Continue learning' : rec.kind === 'revise' ? 'Revise chapter' : 'Start chapter'}
                    </Button>
                  </Link>
                  <StatusBadge status={chapterStatus(state, rec.chapter.id)} />
                  <Badge><Clock className="h-3 w-3" /> ~{rec.chapter.estimatedMinutes} min</Badge>
                  {rec.chapter.status === 'planned' && <Badge tone="amber">Outline only — notes not yet written</Badge>}
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm">You have completed every chapter. Outstanding work!</p>
            )}
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Overall core pathway</div>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-4xl font-semibold tabular-nums text-slate-900 dark:text-white">{overall.percent}%</span>
            <span className="pb-1 text-sm text-slate-500">{overall.done} / {overall.total} chapters</span>
          </div>
          <ProgressBar value={overall.percent} className="mt-3" label="Overall progress" />
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
              <div className="flex items-center gap-1 text-xs text-slate-500"><Flame className="h-3.5 w-3.5 text-amber-500" /> Streak</div>
              <div className="font-semibold">{streak} day{streak === 1 ? '' : 's'}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
              <div className="flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" /> Today</div>
              <div className="font-semibold">{today} / {state.goals.dailyMinutes} min</div>
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-500">This week: {weekChapters} of {state.goals.weeklyChapters} chapter goal</div>
          <ProgressBar value={(weekChapters / Math.max(1, state.goals.weeklyChapters)) * 100} tone="green" className="mt-1" label="Weekly goal" />
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {DASH_DOMAINS.map(({ domain, label }) => {
          const p = domainProficiency(state, domain);
          return (
            <Card key={domain} className="p-4">
              <div className="text-xs font-medium text-slate-500" title={DOMAIN_LABELS[domain]}>{label} proficiency</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">{p.score === null ? '—' : `${p.score}%`}</div>
              <div className="text-[11px] text-slate-500">{p.score === null ? 'No quiz or assessment data yet' : masteryLevel(p.score)}</div>
              <ProgressBar value={p.score ?? 0} className="mt-2" label={`${label} proficiency`} />
              <div className="mt-1 text-[11px] text-slate-400">{p.completed}/{p.available} chapters done</div>
            </Card>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Chapters completed" value={completedCount} hint="incl. provisionally mastered" icon={<CheckCircle2 className="h-4 w-4" />} />
        <Stat label="Quiz attempts" value={attempts.length} hint={avgQuiz === null ? 'No quizzes taken yet' : `Average score ${avgQuiz}%`} icon={<Award className="h-4 w-4" />} />
        <Stat label="Projects" value={`${projectsDone} done`} hint={`${projectsActive} in progress · ${PROJECTS.length} available`} icon={<Briefcase className="h-4 w-4" />} />
        <Stat label="Bookmarks & notes" value={state.bookmarks.length + Object.keys(state.notes).length} hint={`${state.bookmarks.length} bookmarks · ${Object.keys(state.notes).length} notes`} icon={<BookOpen className="h-4 w-4" />} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Completion by phase" subtitle="Core pathway phases (completed + provisionally mastered chapters)" />
          <div className="h-64 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseData} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#94a3b8" unit="%" />
                <Tooltip formatter={(v) => [`${v}%`, 'Complete']} labelFormatter={(_, p) => p?.[0]?.payload?.title ?? ''} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="percent" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Learning roadmap" subtitle="Your next chapters on the core path" icon={<Map className="h-4 w-4" />} action={<Link to="/curriculum" className="text-xs font-medium text-brand-600">View all</Link>} />
          <ol className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcoming.map((c, i) => (
              <li key={c.id}>
                <Link to={`/chapter/${c.id}`} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{c.title}</span>
                    <span className="text-[11px] text-slate-500">Phase {c.phaseId.slice(1)} · {c.status === 'planned' ? 'outline' : `${c.estimatedMinutes} min`}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Recently studied" icon={<Clock className="h-4 w-4" />} />
          {recent.length === 0 ? (
            <EmptyState title="Nothing yet">Chapters you open will appear here.</EmptyState>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recent.map((h) => (
                <li key={h.at + h.ref}>
                  <Link to={`/chapter/${h.ref}`} className="block px-5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="truncate text-sm font-medium">{h.label}</div>
                    <div className="text-[11px] text-slate-500">{new Date(h.at).toLocaleString()} · {state.chapters[h.ref]?.readPercent ?? 0}% read</div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title="Strengths" subtitle="Chapters with best quiz score ≥ 85%" icon={<TrendingUp className="h-4 w-4" />} />
          {strongest.length === 0 ? (
            <EmptyState title="No strengths measured yet">Score 85%+ on a chapter quiz to see it here.</EmptyState>
          ) : (
            <ul className="space-y-2 p-4">
              {strongest.map((r) => (
                <li key={r.chapter.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link className="truncate hover:text-brand-600" to={`/chapter/${r.chapter.id}`}>{r.chapter.title}</Link>
                  <Badge tone="green">{r.best}%</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title="Areas to strengthen" subtitle="Latest quiz score below 70%" icon={<TrendingDown className="h-4 w-4" />} />
          {weakest.length === 0 ? (
            <EmptyState title="Nothing flagged">Chapters you score under 70% on will be listed for revision.</EmptyState>
          ) : (
            <ul className="space-y-2 p-4">
              {weakest.map((r) => (
                <li key={r.chapter.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link className="truncate hover:text-brand-600" to={`/chapter/${r.chapter.id}`}>{r.chapter.title}</Link>
                  <Badge tone="amber">{r.latest}%</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Project progress" icon={<Briefcase className="h-4 w-4" />} action={<Link to="/projects" className="text-xs font-medium text-brand-600">All projects</Link>} />
        {Object.keys(state.projects).length === 0 ? (
          <EmptyState title="No projects started">Start with a beginner Python project once you finish Phase 2.</EmptyState>
        ) : (
          <ul className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(state.projects).map(([id, p]) => {
              const proj = PROJECTS.find((x) => x.id === id);
              if (!proj) return null;
              const pct = Math.round((p.milestonesDone.length / Math.max(1, proj.milestones.length)) * 100);
              return (
                <li key={id}>
                  <Link to={`/projects/${id}`} className="block rounded-lg border border-slate-200 p-3 hover:border-brand-300 dark:border-slate-700">
                    <div className="truncate text-sm font-medium">{proj.title}</div>
                    <div className="mb-2 text-[11px] text-slate-500">{p.status.replace('-', ' ')} · {pct}% of milestones</div>
                    <ProgressBar value={pct} tone={p.status === 'completed' ? 'green' : 'brand'} label={`${proj.title} progress`} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
