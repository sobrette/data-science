import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, Database, Eraser, Eye, Info, Lightbulb, Loader2, Play, RotateCcw, Square, Target, XCircle } from 'lucide-react';
import { useApp } from '../state/AppState';
import { CodeEditor } from '../components/code/CodeEditor';
import { CopyButton } from '../components/code/CodeBlock';
import { Badge, Button, Card, Tabs } from '../components/ui';
import { getRunner, type OutputLine } from '../services/python/runner';
import { DATASETS, datasetFiles, parseCsvPreview } from '../content/datasets';
import { EXERCISES, type Exercise } from '../content/exercises';
import { STARTER_CODE } from '../services/storage';
import { chapterById } from '../curriculum/chapters';
import { Markdown } from '../components/markdown/Markdown';
import { Link } from 'react-router-dom';

type Side = 'guide' | 'exercises' | 'datasets';

export default function Playground() {
  const { state, update, actions } = useApp();
  const location = useLocation();
  const runner = getRunner();
  const [code, setCode] = useState(state.playground.code);
  const [stdin, setStdin] = useState(state.playground.stdin);
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState<string>(runner.version ? `Python ${runner.version} ready` : 'Python runtime not loaded yet');
  const [running, setRunning] = useState(false);
  const [side, setSide] = useState<Side>('guide');
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [checkResult, setCheckResult] = useState<'pass' | 'fail' | null>(null);
  const [showHint, setShowHint] = useState(false);
  const outRef = useRef<HTMLDivElement>(null);
  const dark = document.documentElement.classList.contains('dark');

  // Code sent from a lesson's "Try in playground" button.
  useEffect(() => {
    const incoming = (location.state as { code?: string } | null)?.code;
    if (incoming) {
      setCode(incoming);
      setExercise(null);
      window.history.replaceState({}, '');
    }
  }, [location.state]);

  useEffect(() => {
    const off = runner.on((e) => {
      if (e.type === 'status') setStatus(e.text);
      if (e.type === 'ready') setStatus(`Python ${e.version} ready`);
      if (e.type === 'line') setLines((l) => [...l, e.line]);
    });
    return () => {
      off();
    };
  }, [runner]);

  useEffect(() => {
    const t = setTimeout(() => update((s) => ({ ...s, playground: { code, stdin } })), 400);
    return () => clearTimeout(t);
  }, [code, stdin, update]);

  useEffect(() => {
    outRef.current?.scrollTo({ top: outRef.current.scrollHeight });
  }, [lines, images]);

  const execute = async (source: string, isCheck = false) => {
    setRunning(true);
    setLines([]);
    setImages([]);
    setCheckResult(null);
    const result = await runner.run(source, { files: datasetFiles(), stdin });
    setImages(result.images);
    setRunning(false);
    setStatus(result.ok ? `Finished${result.elapsed !== undefined ? ` in ${Math.round(result.elapsed)} ms` : ''}` : 'Finished with an error');
    if (isCheck) setCheckResult(result.ok ? 'pass' : 'fail');
    actions.log({ type: 'playground', ref: exercise?.id ?? 'playground', label: exercise ? `Exercise: ${exercise.title}` : 'Ran code in the playground' });
    return result.ok;
  };

  const run = () => !running && execute(code);
  const check = () => exercise && !running && execute(`${code}\n\n# ---- automatic check ----\n${exercise.check}\nprint("\\n✅ All checks passed!")`, true);

  const loadExercise = (ex: Exercise) => {
    setExercise(ex);
    setCode(ex.starter);
    setShowHint(false);
    setCheckResult(null);
    setLines([]);
    setImages([]);
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Python Playground</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">
            Real CPython {runner.version ?? '3.12'} running in your browser via <b>Pyodide</b> (WebAssembly). Supports the standard library, NumPy, Pandas,
            Matplotlib, SciPy, scikit-learn, statsmodels and SymPy (downloaded on first import). An internet connection is required the first time.
          </p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-slate-500" role="status">
          {running && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {status}
        </span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <div className="grid min-w-0 gap-4 lg:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-800">
              <Button size="sm" onClick={run} disabled={running}><Play className="h-3.5 w-3.5" /> Run <kbd className="ml-1 hidden text-[10px] opacity-70 sm:inline">Ctrl+Enter</kbd></Button>
              {running && <Button size="sm" variant="danger" onClick={() => { runner.stop(); setRunning(false); setStatus('Stopped'); }}><Square className="h-3.5 w-3.5" /> Stop</Button>}
              {exercise && <Button size="sm" variant="secondary" onClick={check} disabled={running}><Target className="h-3.5 w-3.5" /> Check solution</Button>}
              <div className="ml-auto flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => setCode(exercise ? exercise.starter : STARTER_CODE)} title="Reset code"><RotateCcw className="h-3.5 w-3.5" /> Reset</Button>
                <span className="rounded bg-slate-900"><CopyButton text={code} /></span>
              </div>
            </div>
            <CodeEditor value={code} onChange={setCode} onRun={run} dark={dark} height={460} />
          </Card>

          <Card className="flex min-h-[300px] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Output console</span>
              <Button size="sm" variant="ghost" onClick={() => { setLines([]); setImages([]); }}><Eraser className="h-3.5 w-3.5" /> Clear</Button>
            </div>
            <div ref={outRef} className="flex-1 overflow-auto bg-slate-950 p-4 font-mono text-[13px] leading-relaxed" aria-live="polite">
              {lines.length === 0 && images.length === 0 && <span className="text-slate-500">Output appears here. Press Run.</span>}
              {lines.map((l, i) => (
                <pre key={i} className={`whitespace-pre-wrap ${l.kind === 'error' ? 'text-rose-300' : l.kind === 'stderr' ? 'text-amber-300' : l.kind === 'result' ? 'text-sky-300' : l.kind === 'info' ? 'text-slate-400 italic' : 'text-slate-100'}`}>
                  {l.kind === 'result' ? `Out: ${l.text}` : l.text}
                </pre>
              ))}
              {images.map((src, i) => <img key={i} src={`data:image/png;base64,${src}`} alt={`Matplotlib figure ${i + 1}`} className="mt-3 max-w-full rounded bg-white" />)}
              {checkResult === 'pass' && <div className="mt-3 flex items-center gap-2 font-sans text-sm text-emerald-400"><CheckCircle2 className="h-4 w-4" /> Exercise solved.</div>}
              {checkResult === 'fail' && <div className="mt-3 flex items-center gap-2 font-sans text-sm text-rose-300"><XCircle className="h-4 w-4" /> Not yet — read the AssertionError message above.</div>}
            </div>
            <details className="border-t border-slate-200 dark:border-slate-800">
              <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-slate-500">Standard input for <code>input()</code> {stdin ? `(${stdin.split('\n').length} line(s))` : ''}</summary>
              <textarea value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder={'One line per input() call, e.g.\nAlex\n42'} aria-label="Standard input" className="h-20 w-full border-0 bg-slate-50 p-3 font-mono text-xs outline-none dark:bg-slate-900" />
            </details>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 p-2 dark:border-slate-800">
            <Tabs<Side> value={side} onChange={setSide} tabs={[{ id: 'guide', label: 'Guide' }, { id: 'exercises', label: `Exercises (${EXERCISES.length})` }, { id: 'datasets', label: 'Datasets' }]} />
          </div>
          <div className="max-h-[760px] overflow-y-auto p-4 text-sm">
            {side === 'guide' && (
              <div className="space-y-3 text-slate-600 dark:text-slate-300">
                {exercise ? (
                  <>
                    <Badge tone="brand">Current exercise</Badge>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">{exercise.title}</h2>
                    <Markdown source={exercise.instructions} className="prose-sm" />
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setShowHint((h) => !h)}><Lightbulb className="h-3.5 w-3.5" /> {showHint ? 'Hide hint' : 'Hint'}</Button>
                      <Button size="sm" variant="secondary" onClick={() => setCode(exercise.solution)}><Eye className="h-3.5 w-3.5" /> Show solution</Button>
                    </div>
                    {showHint && <Markdown source={`\`${exercise.hint}\``} className="prose-sm" />}
                    {checkResult === 'pass' && <Markdown source={`**Why it works:** ${exercise.explanation}`} className="prose-sm" />}
                    <Link to={`/chapter/${exercise.chapterId}`} className="block text-xs text-brand-600">Related chapter: {chapterById(exercise.chapterId)?.title}</Link>
                  </>
                ) : (
                  <>
                    <h2 className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white"><Info className="h-4 w-4" /> How this playground works</h2>
                    <ul className="list-disc space-y-1.5 pl-5">
                      <li><b>Run</b> executes the whole editor as a script, like <code>python main.py</code>. Variables persist between runs until you press <b>Stop</b> (which restarts the interpreter).</li>
                      <li>The value of a final bare expression is shown as <code>Out:</code>, like in Jupyter.</li>
                      <li><code>input()</code> reads from the <b>Standard input</b> box under the console, one line per call.</li>
                      <li>Matplotlib figures are rendered as images after your code finishes (no need for <code>plt.show()</code>, though it is harmless).</li>
                      <li>The sample CSVs from the <b>Datasets</b> tab are available as files, e.g. <code>pd.read_csv("transactions.csv")</code>.</li>
                      <li>Limitations: no network requests from Python, no threads/subprocesses, and packages without WebAssembly builds cannot be installed.</li>
                    </ul>
                    <p>Pick a guided exercise from the <b>Exercises</b> tab — each one checks your answer automatically.</p>
                  </>
                )}
              </div>
            )}
            {side === 'exercises' && (
              <ul className="space-y-2">
                {EXERCISES.map((ex) => (
                  <li key={ex.id}>
                    <button onClick={() => { loadExercise(ex); setSide('guide'); }} className={`w-full rounded-lg border p-3 text-left hover:border-brand-300 ${exercise?.id === ex.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40' : 'border-slate-200 dark:border-slate-700'}`}>
                      <div className="font-medium">{ex.title}</div>
                      <div className="text-xs text-slate-500">{chapterById(ex.chapterId)?.title}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {side === 'datasets' && (
              <div className="space-y-5">
                <p className="text-xs text-slate-500">All datasets are <b>synthetic</b> — generated from a fixed random seed for teaching. They are written into the interpreter’s working directory before every run.</p>
                {DATASETS.map((d) => {
                  const prev = parseCsvPreview(d.csv, 5);
                  return (
                    <div key={d.file}>
                      <div className="flex items-center gap-1.5 font-semibold"><Database className="h-4 w-4 text-brand-500" /> {d.file}</div>
                      <p className="mt-0.5 text-xs text-slate-500">{d.description} ({prev.total} rows)</p>
                      <div className="mt-2 overflow-x-auto rounded border border-slate-200 dark:border-slate-700">
                        <table className="text-[11px]">
                          <thead className="bg-slate-50 dark:bg-slate-800"><tr>{prev.header.map((h) => <th key={h} className="px-2 py-1 text-left font-medium">{h}</th>)}</tr></thead>
                          <tbody>{prev.rows.map((r, i) => <tr key={i} className="border-t border-slate-100 dark:border-slate-800">{r.map((c, j) => <td key={j} className="whitespace-nowrap px-2 py-1">{c || <span className="text-rose-400">∅</span>}</td>)}</tr>)}</tbody>
                        </table>
                      </div>
                      <Button size="sm" variant="ghost" className="mt-1" onClick={() => { setExercise(null); setCode(`import pandas as pd\n\ndf = pd.read_csv("${d.file}")\nprint(df.shape)\nprint(df.dtypes)\ndf.head()\n`); }}>
                        Load with pandas
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
