import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Flame, RotateCcw, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../state/AppState';
import { Badge, Card, CardHeader, EmptyState, PageHeader, ProgressBar, Stat } from '../components/ui';
import { allDomainProficiency, chapterScoreRanking, chapterStatus, masteryLevel, phaseProgress, recurringMistakes } from '../services/progress';
import { revisionSuggestions } from '../services/recommendation';
import { currentStreak, lastNDays, longestStreak } from '../services/activity';
import { PHASES } from '../curriculum/phases';
import { CHAPTERS, chapterById } from '../curriculum/chapters';
import { DOMAIN_LABELS } from '../types';
import { PROJECTS } from '../content/projects';
import { CAREER_MILESTONES } from '../services/career';

export default function Analytics() {
  const { state } = useApp();
  const prof = allDomainProficiency(state);
  const radar = prof.map((p) => ({ domain: DOMAIN_LABELS[p.domain], score: p.score ?? 0, hasData: p.score !== null }));
  const phases = PHASES.map((p) => ({ name: `P${p.number}`, title: p.title, ...phaseProgress(state, p.id) }));
  const pyChapters = CHAPTERS.filter((c) => ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'].includes(c.phaseId));
  const pyDone = pyChapters.filter((c) => ['completed', 'provisionally-mastered'].includes(chapterStatus(state, c.id))).length;
  const quizHistory = [...state.quizAttempts].sort((a, b) => a.at.localeCompare(b.at)).map((a, i) => ({ n: i + 1, score: a.score, chapter: chapterById(a.chapterId)?.title ?? a.chapterId }));
  const days = lastNDays(state.activity, 84);
  const maxMin = Math.max(1, ...days.map((d) => d.minutes));
  const mistakes = recurringMistakes(state).slice(0, 8);
  const { strongest, weakest } = chapterScoreRanking(state);
  const revise = revisionSuggestions(state, 6);
  const projDone = Object.values(state.projects).filter((p) => p.status === 'completed').length;
  const milestones = CAREER_MILESTONES.map((m) => ({ ...m, done: m.check(state) }));
  const totalMinutes = Object.values(state.activity).reduce((s, d) => s + d.minutes, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="Progress analytics" description="Computed from your real activity in this browser: chapters, quizzes, assessments, flashcards and projects." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Active study time" value={`${Math.round(totalMinutes / 6) / 10} h`} hint="counted while reading with recent interaction" />
        <Stat label="Current streak" value={`${currentStreak(state.activity)} days`} hint={`Longest: ${longestStreak(state.activity)} days`} icon={<Flame className="h-4 w-4" />} />
        <Stat label="Python track (Phases 0–5)" value={`${pyDone}/${pyChapters.length}`} hint="chapters complete or mastered" />
        <Stat label="Quiz attempts" value={state.quizAttempts.length} hint={quizHistory.length ? `Latest ${quizHistory[quizHistory.length - 1].score}%` : 'none yet'} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Skill radar" subtitle="Mean of best quiz scores and assessment results per domain. Domains without evidence show 0 and are listed below." />
          <div className="h-80 p-2">
            <ResponsiveContainer>
              <RadarChart data={radar} outerRadius="70%">
                <PolarGrid stroke="#94a3b855" />
                <PolarAngleAxis dataKey="domain" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} angle={90} />
                <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.35} />
                <Tooltip formatter={(v, _n, p) => [(p.payload as { hasData: boolean }).hasData ? `${v}%` : 'no data', 'Proficiency']} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="px-5 pb-4 text-xs text-slate-500">No evidence yet: {prof.filter((p) => p.score === null).map((p) => DOMAIN_LABELS[p.domain]).join(', ') || 'none'}</div>
        </Card>
        <Card>
          <CardHeader title="Domain proficiency" />
          <ul className="space-y-3 p-5">
            {prof.map((p) => (
              <li key={p.domain}>
                <div className="flex justify-between text-sm"><span>{DOMAIN_LABELS[p.domain]}</span><span className="text-slate-500">{p.score === null ? 'no data' : `${p.score}% · ${masteryLevel(p.score)}`}</span></div>
                <ProgressBar value={p.score ?? 0} className="mt-1" label={DOMAIN_LABELS[p.domain]} />
                <div className="mt-0.5 text-[11px] text-slate-400">{p.evidence} evidence item(s) · {p.completed}/{p.available} chapters done</div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Completion by learning phase" />
          <div className="h-72 p-3">
            <ResponsiveContainer>
              <BarChart data={phases} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b833" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <Tooltip formatter={(v, _n, p) => [`${v}% (${(p.payload as { done: number }).done}/${(p.payload as { total: number }).total})`, 'Complete']} labelFormatter={(_l, p) => p?.[0]?.payload?.title} />
                <Bar dataKey="percent" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Quiz score history" subtitle="Every attempt in chronological order" />
          {quizHistory.length === 0 ? <EmptyState title="No quiz attempts yet" /> : (
            <div className="h-72 p-3">
              <ResponsiveContainer>
                <LineChart data={quizHistory} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                  <XAxis dataKey="n" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip formatter={(v) => [`${v}%`, 'Score']} labelFormatter={(_l, p) => p?.[0]?.payload?.chapter} />
                  <Legend />
                  <Line dataKey="score" name="score %" stroke="#6366f1" dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Study activity" subtitle="Last 12 weeks — darker = more active minutes" />
        <div className="overflow-x-auto p-5">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
            {days.map((d) => {
              const active = d.minutes + d.quizzes + d.cards + d.chaptersRead > 0;
              const intensity = d.minutes / maxMin;
              return <div key={d.date} title={`${d.date}: ${d.minutes} min, ${d.quizzes} quizzes, ${d.cards} cards`} className="h-3.5 w-3.5 rounded-sm" style={{ background: active ? `rgba(99,102,241,${0.25 + 0.75 * intensity})` : 'rgba(148,163,184,0.18)' }} />;
            })}
          </div>
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Strongest concepts" icon={<TrendingUp className="h-4 w-4" />} />
          {strongest.length === 0 ? <EmptyState title="None yet">Score ≥ 85% on a quiz.</EmptyState> : <ul className="space-y-2 p-4 text-sm">{strongest.map((r) => <li key={r.chapter.id} className="flex justify-between gap-2"><Link to={`/chapter/${r.chapter.id}`} className="truncate hover:text-brand-600">{r.chapter.title}</Link><Badge tone="green">{r.best}%</Badge></li>)}</ul>}
        </Card>
        <Card>
          <CardHeader title="Weakest concepts" icon={<TrendingDown className="h-4 w-4" />} />
          {weakest.length === 0 ? <EmptyState title="None flagged" /> : <ul className="space-y-2 p-4 text-sm">{weakest.map((r) => <li key={r.chapter.id} className="flex justify-between gap-2"><Link to={`/chapter/${r.chapter.id}`} className="truncate hover:text-brand-600">{r.chapter.title}</Link><Badge tone="amber">{r.latest}%</Badge></li>)}</ul>}
        </Card>
        <Card>
          <CardHeader title="Recurring mistakes" subtitle="Questions missed in 2+ attempts" icon={<AlertTriangle className="h-4 w-4" />} />
          {mistakes.length === 0 ? <EmptyState title="No recurring mistakes" /> : <ul className="space-y-2 p-4 text-sm">{mistakes.map((m) => <li key={m.chapterId + m.questionId} className="flex justify-between gap-2"><Link to={`/quiz/${m.chapterId}`} className="truncate hover:text-brand-600">{chapterById(m.chapterId)?.title} · {m.questionId}</Link><Badge tone="red">{m.wrong}×</Badge></li>)}</ul>}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Revision recommendations" icon={<RotateCcw className="h-4 w-4" />} />
          {revise.length === 0 ? <EmptyState title="Nothing to revise right now" /> : <ul className="divide-y divide-slate-100 dark:divide-slate-800">{revise.map((r) => <li key={r.chapter.id}><Link to={`/chapter/${r.chapter.id}`} className="flex justify-between gap-2 px-5 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/40"><span className="truncate">{r.chapter.title}</span><span className="shrink-0 text-xs text-slate-500">{r.why}</span></Link></li>)}</ul>}
        </Card>
        <Card>
          <CardHeader title="Projects & career milestones" subtitle={`${projDone} of ${PROJECTS.length} projects completed`} />
          <ul className="space-y-2 p-5 text-sm">
            {milestones.map((m) => <li key={m.id} className="flex items-center gap-2"><span className={`h-4 w-4 shrink-0 rounded-full border-2 ${m.done ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}`} /><span className={m.done ? '' : 'text-slate-500'}>{m.label}</span></li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}
