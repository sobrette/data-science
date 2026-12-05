import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw, Shuffle, Trophy } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../state/AppState';
import { chapterById } from '../curriculum/chapters';
import { loadLesson, loadQuiz } from '../content/loader';
import { prepareQuiz, scoreQuiz, type PresentedQuestion } from '../services/quiz';
import { attemptsFor, masteryLevel, recurringMistakes } from '../services/progress';
import { slugFor } from '../lib/markdown';
import { Badge, Button, Card, PageHeader, ProgressBar } from '../components/ui';
import { QuestionView, InlineMd } from '../components/quiz/QuestionView';
import type { QuizAttempt, QuizQuestion } from '../types';
import NotFound from './NotFound';

type Phase = 'intro' | 'running' | 'done';

export default function QuizPage() {
  const { id = '' } = useParams();
  const chapter = chapterById(id);
  const { state, actions } = useApp();
  const [questions, setQuestions] = useState<QuizQuestion[] | null | undefined>(undefined);
  const [lesson, setLesson] = useState<string>('');
  const [phase, setPhase] = useState<Phase>('intro');
  const [shuffleQ, setShuffleQ] = useState(true);
  const [shuffleO, setShuffleO] = useState(true);
  const [presented, setPresented] = useState<PresentedQuestion[]>([]);
  const [i, setI] = useState(0);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (!chapter) return;
    loadQuiz(chapter.id).then(setQuestions);
    loadLesson(chapter.id).then((m) => setLesson(m ?? ''));
    setPhase('intro');
  }, [chapter]);

  const history = useMemo(() => (chapter ? attemptsFor(state, chapter.id) : []), [state, chapter]);
  const mistakes = useMemo(() => (chapter ? recurringMistakes(state).filter((m) => m.chapterId === chapter.id) : []), [state, chapter]);

  if (!chapter) return <NotFound />;
  if (questions === undefined) return <div className="p-10 text-center text-sm text-slate-500">Loading quiz…</div>;
  if (questions === null)
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <PageHeader title={`${chapter.title} — quiz`} description="This chapter's quiz is planned and has not been written yet." />
        <Link to={`/chapter/${chapter.id}`}><Button variant="secondary"><ArrowLeft className="h-4 w-4" /> Back to chapter</Button></Link>
      </div>
    );

  const start = () => {
    setPresented(prepareQuiz(questions, { shuffleQuestions: shuffleQ, shuffleOptions: shuffleO }));
    setResponses({});
    setRevealed({});
    setI(0);
    setResult(null);
    setPhase('running');
  };

  const finish = () => {
    const attempt = scoreQuiz(chapter.id, questions, responses);
    actions.recordQuiz(attempt, chapter.title);
    setResult(attempt);
    setPhase('done');
    window.scrollTo(0, 0);
  };

  const refLink = (q: QuizQuestion) => {
    const slug = lesson ? slugFor(lesson, q.reference) : null;
    return `/chapter/${chapter.id}${slug ? `#${slug}` : ''}`;
  };

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <PageHeader eyebrow="Chapter quiz" title={chapter.title} description={`${questions.length} questions mixing syntax, output prediction, debugging and concepts. Every answer comes with an explanation and a link back to the notes.`} />
        <Card className="p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-600" checked={shuffleQ} onChange={(e) => setShuffleQ(e.target.checked)} /> Shuffle question order</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-600" checked={shuffleO} onChange={(e) => setShuffleO(e.target.checked)} /> Shuffle answer options</label>
          </div>
          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
            <b>Mastery thresholds:</b> below 50% needs improvement · 50–69% developing · 70–84% proficient · 85–100% strong understanding.
            Scoring 70%+ marks the chapter complete; a latest score below 70% flags it as <i>needs revision</i>.
          </div>
          <Button className="mt-5" onClick={start}><Shuffle className="h-4 w-4" /> {history.length ? 'Retake quiz' : 'Start quiz'}</Button>
        </Card>
        {history.length > 0 && (
          <Card className="mt-4 p-6">
            <h2 className="text-sm font-semibold">Your attempts</h2>
            <div className="mt-1 text-xs text-slate-500">
              Latest {history[history.length - 1].score}% · Best {Math.max(...history.map((h) => h.score))}% · {history.length} attempt{history.length > 1 ? 's' : ''}
            </div>
            <div className="mt-3 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history.map((h, n) => ({ n: n + 1, score: h.score }))} margin={{ left: -20, right: 10 }}>
                  <XAxis dataKey="n" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <Tooltip formatter={(v) => [`${v}%`, 'Score']} labelFormatter={(l) => `Attempt ${l}`} />
                  <Line dataKey="score" stroke="#6366f1" strokeWidth={2} dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {mistakes.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold">Recurring mistakes</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {mistakes.map((m) => {
                    const q = questions.find((x) => x.id === m.questionId);
                    if (!q) return null;
                    return (
                      <li key={m.questionId} className="flex items-start justify-between gap-2">
                        <Link to={refLink(q)} className="text-slate-700 hover:text-brand-600 dark:text-slate-300"><InlineMd text={q.prompt.split('\n')[0]} /></Link>
                        <Badge tone="amber">missed {m.wrong}×</Badge>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </Card>
        )}
      </div>
    );
  }

  if (phase === 'done' && result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Card className="p-6 text-center">
          <Trophy className={`mx-auto h-10 w-10 ${result.score >= 70 ? 'text-amber-500' : 'text-slate-400'}`} />
          <div className="mt-2 text-4xl font-semibold tabular-nums">{result.score}%</div>
          <div className="text-sm text-slate-500">{result.correctCount} of {result.total} correct · {masteryLevel(result.score)}</div>
          <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 dark:text-slate-400">
            {result.score >= 70 ? 'Chapter marked complete. Review any misses below, then continue.' : 'This chapter is now flagged for revision. Re-read the linked sections below, then retake the quiz.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={start}><RotateCcw className="h-4 w-4" /> Retake (reshuffled)</Button>
            <Link to={`/chapter/${chapter.id}`}><Button variant="secondary"><BookOpen className="h-4 w-4" /> Back to notes</Button></Link>
            <Link to="/"><Button>Dashboard <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </Card>
        <h2 className="mb-3 mt-8 text-lg font-semibold">Review</h2>
        <div className="space-y-4">
          {presented.map((q, n) => {
            const chosen = responses[q.id];
            return (
              <Card key={q.id} className="p-5">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                  <span>Question {n + 1}</span>
                  <Badge tone={chosen === q.correct ? 'green' : 'red'}>{chosen === q.correct ? 'Correct' : chosen === undefined || chosen === -1 ? 'Skipped' : 'Incorrect'}</Badge>
                </div>
                <QuestionView kind={q.kind} prompt={q.prompt} code={q.code} order={q.order} options={q.options} selected={chosen} onSelect={() => undefined} revealed correct={q.correct} explanation={q.explanation} />
                <Link to={refLink(q)} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-600"><BookOpen className="h-3.5 w-3.5" /> Study notes: {q.reference}</Link>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const q = presented[i];
  const isRevealed = !!revealed[q.id];
  const answeredCount = Object.keys(responses).length;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex items-center justify-between text-sm">
        <Link to={`/chapter/${chapter.id}`} className="text-slate-500 hover:text-brand-600">{chapter.title}</Link>
        <span className="tabular-nums text-slate-500">Question {i + 1} / {presented.length}</span>
      </div>
      <ProgressBar value={((i + (isRevealed ? 1 : 0)) / presented.length) * 100} className="mb-6" label="Quiz progress" />
      <Card className="p-6">
        <QuestionView
          kind={q.kind}
          prompt={q.prompt}
          code={q.code}
          order={q.order}
          options={q.options}
          selected={responses[q.id]}
          onSelect={(o) => setResponses((r) => ({ ...r, [q.id]: o }))}
          revealed={isRevealed}
          correct={q.correct}
          explanation={q.explanation}
          footer={
            isRevealed ? (
              <Link to={refLink(q)} target="_blank" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-600"><BookOpen className="h-3.5 w-3.5" /> Study notes: {q.reference}</Link>
            ) : null
          }
        />
        <div className="mt-6 flex items-center justify-between gap-2">
          <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}><ArrowLeft className="h-4 w-4" /> Back</Button>
          <div className="flex gap-2">
            {!isRevealed && <Button variant="secondary" disabled={responses[q.id] === undefined} onClick={() => setRevealed((r) => ({ ...r, [q.id]: true }))}>Check answer</Button>}
            {i < presented.length - 1 ? (
              <Button onClick={() => { if (responses[q.id] !== undefined) setRevealed((r) => ({ ...r, [q.id]: true })); setI(i + 1); }}>{responses[q.id] !== undefined ? 'Next' : 'Skip'} <ArrowRight className="h-4 w-4" /></Button>
            ) : (
              <Button onClick={finish}>Finish ({answeredCount}/{presented.length} answered)</Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
