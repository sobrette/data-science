import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Sparkles } from 'lucide-react';
import { useApp } from '../state/AppState';
import { PLACEMENT, placementByDomain } from '../content/placement';
import { IDK, proficiencyBand, provisionalMastery, scoreDomain } from '../services/placement';
import { Badge, Button, Card, PageHeader, ProgressBar } from '../components/ui';
import { QuestionView } from '../components/quiz/QuestionView';
import { DOMAINS, DOMAIN_LABELS, type Domain } from '../types';
import { chapterById } from '../curriculum/chapters';

const DOMAIN_DESC: Record<Domain, string> = {
  programming: 'Language-agnostic software engineering knowledge. Recognised as transferable — it never marks Python chapters as mastered.',
  python: 'Python syntax, behaviour, collections, functions, modules, files and OOP — the core of Phases 0–5.',
  sql: 'Analytical SQL: joins, aggregation, NULLs, CTEs and window functions.',
  math: 'Notation, logs, linear algebra and calculus for ML.',
  probability: 'Rules of probability, Bayes, distributions and the CLT.',
  statistics: 'Descriptive statistics, inference, tests and their interpretation.',
  'data-analysis': 'NumPy arrays and Pandas DataFrames.',
  ml: 'ML workflow, generalisation, leakage and evaluation.',
};

export default function Assessment() {
  const { domain } = useParams();
  const { state, update, actions } = useApp();
  const navigate = useNavigate();
  const d = domain as Domain | undefined;
  const valid = d && DOMAINS.includes(d);

  if (!valid) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <PageHeader title="Assessments" description="Separate, optional diagnostics per domain. Answer honestly — choosing “I don't know” is better than guessing, because recommendations are built from these results." />
        {state.placement.path === 'beginner' && (
          <Card className="mb-4 border-emerald-200 p-4 text-sm dark:border-emerald-900">
            You told us you have never used Python, so you do <b>not</b> need to take the Python assessment — start at <Link className="text-brand-600 underline" to="/chapter/p0-what-is-python">Phase 0</Link>. The other assessments (SQL, maths, statistics…) are still useful for skipping material you already know.
          </Card>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {DOMAINS.map((dom) => {
            const r = state.placement.domainResults[dom];
            const count = placementByDomain(dom).length;
            return (
              <Card key={dom} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold">{DOMAIN_LABELS[dom]}</h2>
                  {r ? <Badge tone="green"><CheckCircle2 className="h-3 w-3" /> {proficiencyBand(r)}</Badge> : <Badge>{count} questions</Badge>}
                </div>
                <p className="mt-1 flex-1 text-sm text-slate-500">{DOMAIN_DESC[dom]}</p>
                {r && (
                  <div className="mt-3 text-xs text-slate-500">
                    {r.correct}/{r.total} correct · {r.unknown} “I don't know” · {new Date(r.completedAt).toLocaleDateString()}
                    <ProgressBar value={(r.correct / r.total) * 100} className="mt-1" label={`${DOMAIN_LABELS[dom]} score`} />
                  </div>
                )}
                <Link to={`/assessment/${dom}`} className="mt-4"><Button size="sm" variant={r ? 'secondary' : 'primary'}><ClipboardCheck className="h-4 w-4" /> {r ? 'Retake' : 'Start'}</Button></Link>
              </Card>
            );
          })}
        </div>
        {state.placement.provisionallyMastered.length > 0 && (
          <Card className="mt-6 p-5">
            <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-violet-500" /> Provisionally mastered chapters</h2>
            <p className="mt-1 text-xs text-slate-500">Rule: a chapter is provisionally mastered when at least 2 assessment questions test it and you answered all of them correctly. These chapters stay fully accessible; if you open one it becomes “in progress”, and its quiz can confirm or revoke mastery.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {state.placement.provisionallyMastered.map((id) => <Link key={id} to={`/chapter/${id}`}><Badge tone="violet" className="px-3 py-1">{chapterById(id)?.title ?? id}</Badge></Link>)}
            </div>
            <Button size="sm" variant="ghost" className="mt-3" onClick={() => update((s) => ({ ...s, placement: { ...s.placement, provisionallyMastered: [] } }))}>Clear provisional mastery</Button>
          </Card>
        )}
      </div>
    );
  }

  return <DomainRunner key={d} domain={d!} onDone={(answers) => {
    const result = scoreDomain(d!, PLACEMENT, answers);
    update((s) => {
      const allAnswers = { ...s.placement.answers, ...answers };
      return {
        ...s,
        profile: { ...s.profile, onboarded: true },
        placement: { ...s.placement, path: s.placement.path ?? 'assessed', answers: allAnswers, domainResults: { ...s.placement.domainResults, [d!]: result }, provisionallyMastered: provisionalMastery(PLACEMENT, allAnswers) },
      };
    });
    actions.log({ type: 'placement', ref: d!, label: `${DOMAIN_LABELS[d!]} assessment — ${result.correct}/${result.total}` });
    navigate(`/assessment`);
  }} />;
}

function DomainRunner({ domain, onDone }: { domain: Domain; onDone: (answers: Record<string, number>) => void }) {
  const questions = useMemo(() => placementByDomain(domain), [domain]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const q = questions[i];
  const order = useMemo(() => q.options.map((_, k) => k), [q]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-3 flex items-center justify-between text-sm">
        <Link to="/assessment" className="text-slate-500 hover:text-brand-600">← {DOMAIN_LABELS[domain]} assessment</Link>
        <span className="text-slate-500">{i + 1} / {questions.length}</span>
      </div>
      <ProgressBar value={done ? 100 : (i / questions.length) * 100} className="mb-6" label="Assessment progress" />
      {!done && <Card className="p-6">
        <QuestionView prompt={q.prompt} code={q.code} order={order} options={q.options.map((t) => ({ text: t }))} selected={answers[q.id]} onSelect={(o) => setAnswers((a) => ({ ...a, [q.id]: o }))} revealed={false} correct={q.correct} allowIdk />
        <p className="mt-4 text-xs text-slate-500">Answers are revealed at the end, so earlier answers don't hint at later ones.</p>
        <div className="mt-5 flex justify-between">
          <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}><ArrowLeft className="h-4 w-4" /> Back</Button>
          {i < questions.length - 1 ? (
            <Button disabled={answers[q.id] === undefined} onClick={() => setI(i + 1)}>Next <ArrowRight className="h-4 w-4" /></Button>
          ) : (
            <Button disabled={answers[q.id] === undefined} onClick={() => setDone(true)}>See results</Button>
          )}
        </div>
      </Card>}
      {done && <Review questions={questions} answers={answers} onSave={() => onDone(answers)} />}
    </div>
  );
}

function Review({ questions, answers, onSave }: { questions: typeof PLACEMENT; answers: Record<string, number>; onSave: () => void }) {
  const correct = questions.filter((q) => answers[q.id] === q.correct).length;
  return (
    <Card className="mt-6 p-6">
      <h2 className="text-lg font-semibold">Result: {correct} / {questions.length} correct</h2>
      <ul className="mt-4 space-y-3 text-sm">
        {questions.map((q) => {
          const a = answers[q.id];
          const ok = a === q.correct;
          return (
            <li key={q.id} className="border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-start justify-between gap-2">
                <span>{q.prompt.replace(/\$/g, '')}</span>
                <Badge tone={ok ? 'green' : a === IDK ? 'slate' : 'red'}>{ok ? 'Correct' : a === IDK ? "Didn't know" : 'Incorrect'}</Badge>
              </div>
              <div className="mt-1 text-xs text-slate-500">Answer: {q.options[q.correct].replace(/[`$]/g, '')} — {q.explanation}</div>
            </li>
          );
        })}
      </ul>
      <Button className="mt-4" onClick={onSave}>Save results and update my roadmap</Button>
    </Card>
  );
}
