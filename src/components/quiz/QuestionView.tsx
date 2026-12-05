import { CheckCircle2, XCircle } from 'lucide-react';
import katex from 'katex';
import type { ReactNode } from 'react';
import { CodeBlock } from '../code/CodeBlock';
import { Markdown } from '../markdown/Markdown';
import { Badge } from '../ui';

export interface QuestionViewProps {
  kind?: string;
  prompt: string;
  code?: string;
  /** Display order of options (original indices). */
  order: number[];
  options: { text: string; why?: string }[];
  selected: number | undefined; // original index, -1 = I don't know
  onSelect: (originalIndex: number) => void;
  revealed: boolean;
  correct: number;
  explanation?: string;
  allowIdk?: boolean;
  footer?: ReactNode;
}

const LETTERS = 'ABCDEFGH';
const KIND_LABEL: Record<string, string> = {
  syntax: 'Python syntax', concept: 'Concept', output: 'Predict the output', debugging: 'Debugging', 'code-reading': 'Code interpretation',
  calculation: 'Calculation', statistics: 'Statistical interpretation', chart: 'Chart interpretation', comparison: 'Comparison', scenario: 'Business scenario',
};

export function QuestionView({ kind, prompt, code, order, options, selected, onSelect, revealed, correct, explanation, allowIdk, footer }: QuestionViewProps) {
  return (
    <div>
      {kind && <Badge tone="brand" className="mb-3">{KIND_LABEL[kind] ?? kind}</Badge>}
      <Markdown source={prompt} className="prose-p:my-1 text-[15px]" />
      {code && <CodeBlock code={code} lang="python" runnable={false} />}
      <div className="mt-4 space-y-2" role="radiogroup" aria-label="Answer options">
        {order.map((orig, display) => {
          const isSel = selected === orig;
          const isRight = orig === correct;
          let cls = 'border-slate-200 hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-700 dark:hover:bg-brand-950/20';
          if (isSel && !revealed) cls = 'border-brand-500 bg-brand-50 ring-1 ring-brand-500 dark:bg-brand-950/40';
          if (revealed && isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30';
          if (revealed && isSel && !isRight) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/30';
          return (
            <div key={orig}>
              <button
                role="radio"
                aria-checked={isSel}
                disabled={revealed}
                onClick={() => onSelect(orig)}
                className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${cls}`}
              >
                <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-semibold opacity-70">{LETTERS[display]}</span>
                <span className="min-w-0 flex-1 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] dark:[&_code]:bg-slate-800">
                  <InlineMd text={options[orig].text} />
                </span>
                {revealed && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
                {revealed && isSel && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}
              </button>
              {revealed && options[orig].why && (
                <p className={`ml-12 mt-1 text-xs ${isRight ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {isRight ? 'Correct: ' : 'Why not: '}
                  <InlineMd text={options[orig].why!} />
                </p>
              )}
            </div>
          );
        })}
        {allowIdk && (
          <button
            role="radio"
            aria-checked={selected === -1}
            disabled={revealed}
            onClick={() => onSelect(-1)}
            className={`w-full rounded-lg border border-dashed px-4 py-2.5 text-left text-sm text-slate-500 ${selected === -1 ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40' : 'border-slate-300 dark:border-slate-700'}`}
          >
            I don’t know
          </button>
        )}
      </div>
      {revealed && explanation && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800/50">
          <div className="mb-1 font-semibold">Explanation</div>
          <Markdown source={explanation} className="prose-sm prose-p:my-1" />
        </div>
      )}
      {footer}
    </div>
  );
}

/** Renders `code` spans in short option strings without a full markdown pass. */
export function InlineMd({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\$[^$]+\$)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`') && p.endsWith('`') && p.length > 1) return <code key={i}>{p.slice(1, -1)}</code>;
        if (p.startsWith('$') && p.endsWith('$') && p.length > 2)
          return <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false }) }} />;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}
