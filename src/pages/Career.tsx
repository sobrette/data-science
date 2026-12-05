import { Link } from 'react-router-dom';
import { CheckCircle2, Circle } from 'lucide-react';
import { useApp } from '../state/AppState';
import { Badge, Card, CardHeader, PageHeader, ProgressBar } from '../components/ui';
import { CAREER_MILESTONES, TRANSFERABLE_SKILLS } from '../services/career';
import { CHAPTERS } from '../curriculum/chapters';
import { chapterStatus, isSatisfied } from '../services/progress';
import { PROJECTS } from '../content/projects';
import { INTERVIEW } from '../content/interview';

export default function Career() {
  const { state, update } = useApp();
  const toggleSkill = (id: string) => update((s) => ({ ...s, career: { ...s.career, transferableSkills: { ...s.career.transferableSkills, [id]: !s.career.transferableSkills[id] } } }));
  const acquired = CHAPTERS.filter((c) => isSatisfied(chapterStatus(state, c.id)));
  const gaps = CHAPTERS.filter((c) => !c.optional && !isSatisfied(chapterStatus(state, c.id)));
  const completedProjects = PROJECTS.filter((p) => state.projects[p.id]?.status === 'completed');
  const cats = ['Python beginner', 'Data analysis', 'Statistics', 'Machine learning', 'Production'] as const;
  // Portfolio readiness: one completed project in each of analysis, statistics and ML, plus one production project = 100%.
  const readinessParts = [
    { label: 'Data analysis project', ok: completedProjects.some((p) => p.category === 'Data analysis') },
    { label: 'Statistics project', ok: completedProjects.some((p) => p.category === 'Statistics') },
    { label: 'Machine learning project', ok: completedProjects.some((p) => p.category === 'Machine learning') },
    { label: 'Production / deployment project', ok: completedProjects.some((p) => p.category === 'Production') },
  ];
  const readiness = (readinessParts.filter((r) => r.ok).length / readinessParts.length) * 100;
  const interviewByCat = [...new Set(INTERVIEW.map((q) => q.category))].map((c) => {
    const qs = INTERVIEW.filter((q) => q.category === c);
    const conf = qs.filter((q) => state.career.interview[q.id] === 'confident').length;
    return { c, total: qs.length, conf, practiced: qs.filter((q) => state.career.interview[q.id]).length };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="Career transition dashboard" description="From Software Engineer to Data Scientist: what you bring, what you've added, and what's left." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Transferable Software Engineering skills" subtitle="Tick the ones you have professional experience with. These are recognised — but they never mark Python chapters as done." />
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {TRANSFERABLE_SKILLS.map((s) => (
              <li key={s.id}>
                <button onClick={() => toggleSkill(s.id)} className="flex w-full items-start gap-3 px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40" aria-pressed={!!state.career.transferableSkills[s.id]}>
                  {state.career.transferableSkills[s.id] ? <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" /> : <Circle className="mt-0.5 h-4 w-4 text-slate-300" />}
                  <span><span className="block text-sm font-medium">{s.label}</span><span className="text-xs text-slate-500">{s.relevance}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Career milestones" />
          <ul className="space-y-3 p-5">
            {CAREER_MILESTONES.map((m) => {
              const ok = m.check(state);
              return <li key={m.id} className="flex items-start gap-2 text-sm">{ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />}<span className={ok ? '' : 'text-slate-500'}>{m.label}</span></li>;
            })}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Newly acquired skills" subtitle={`${acquired.length} chapters completed or mastered`} />
          <div className="flex max-h-72 flex-wrap gap-1.5 overflow-y-auto p-4">
            {acquired.length === 0 ? <p className="text-sm text-slate-500">Complete chapters to build this list.</p> : acquired.map((c) => <Link key={c.id} to={`/chapter/${c.id}`}><Badge tone="green">{c.title}</Badge></Link>)}
          </div>
        </Card>
        <Card>
          <CardHeader title="Remaining knowledge gaps" subtitle={`${gaps.length} core chapters to go`} />
          <ul className="max-h-72 overflow-y-auto p-4 text-sm">
            {gaps.slice(0, 40).map((c) => <li key={c.id} className="py-0.5"><Link className="text-slate-600 hover:text-brand-600 dark:text-slate-300" to={`/chapter/${c.id}`}>{c.title}</Link></li>)}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Portfolio readiness" subtitle="One completed project in each category below" />
          <div className="p-5">
            <div className="text-3xl font-semibold">{readiness}%</div>
            <ProgressBar value={readiness} tone="green" className="mt-2" label="Portfolio readiness" />
            <ul className="mt-3 space-y-1.5 text-sm">{readinessParts.map((r) => <li key={r.label} className="flex items-center gap-2">{r.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Circle className="h-4 w-4 text-slate-300" />}{r.label}</li>)}</ul>
            <div className="mt-4 text-xs text-slate-500">By category: {cats.map((c) => `${c}: ${completedProjects.filter((p) => p.category === c).length}`).join(' · ')}</div>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Interview preparation" action={<Link to="/interview" className="text-xs font-medium text-brand-600">Practise</Link>} />
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {interviewByCat.map((x) => (
            <div key={x.c}>
              <div className="flex justify-between text-sm"><span>{x.c}</span><span className="text-slate-500">{x.conf}/{x.total} confident</span></div>
              <ProgressBar value={(x.conf / x.total) * 100} className="mt-1" label={`${x.c} interview readiness`} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
