import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import json from 'highlight.js/lib/languages/json';
import ini from 'highlight.js/lib/languages/ini';
import powershell from 'highlight.js/lib/languages/powershell';
import pythonRepl from 'highlight.js/lib/languages/python-repl';
import plaintext from 'highlight.js/lib/languages/plaintext';
import { Check, Copy, Play, Terminal } from 'lucide-react';

hljs.registerLanguage('python', python);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('json', json);
hljs.registerLanguage('toml', ini);
hljs.registerLanguage('ini', ini);
hljs.registerLanguage('powershell', powershell);
hljs.registerLanguage('pycon', pythonRepl);
hljs.registerLanguage('plaintext', plaintext);

const LABELS: Record<string, string> = {
  python: 'Python',
  bash: 'Terminal (macOS / Linux)',
  powershell: 'PowerShell (Windows)',
  pycon: 'Python interactive shell',
  sql: 'SQL',
  json: 'JSON',
  toml: 'TOML',
  ini: 'Config',
  text: 'Text',
  plaintext: 'Text',
  output: 'Output',
};

export function highlight(code: string, lang: string) {
  const l = hljs.getLanguage(lang) ? lang : 'plaintext';
  return hljs.highlight(code, { language: l, ignoreIllegals: true }).value;
}

export function CopyButton({ text, className = '' }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white ${className}`}
      aria-label="Copy code"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export function CodeBlock({ code, lang = 'python', runnable }: { code: string; lang?: string; runnable?: boolean }) {
  const navigate = useNavigate();
  const html = useMemo(() => highlight(code, lang), [code, lang]);
  const isOutput = lang === 'output';
  const canRun = runnable ?? lang === 'python';

  if (isOutput) {
    return (
      <div className="not-prose my-4 overflow-hidden rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div className="flex items-center gap-1.5 border-b border-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:text-emerald-400">
          <Terminal className="h-3.5 w-3.5" /> Output
        </div>
        <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed text-emerald-950 dark:text-emerald-100">{code}</pre>
      </div>
    );
  }

  return (
    <div className="not-prose group my-4 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5">
        <span className="text-xs font-medium text-slate-400">{LABELS[lang] ?? lang}</span>
        <div className="flex items-center gap-1">
          {canRun && (
            <button
              type="button"
              onClick={() => navigate('/playground', { state: { code } })}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-brand-300 hover:bg-white/10 hover:text-white"
            >
              <Play className="h-3.5 w-3.5" /> Try in playground
            </button>
          )}
          <CopyButton text={code} />
        </div>
      </div>
      <pre className="overflow-x-auto px-4 py-3 text-[13px] leading-relaxed">
        <code className="hljs font-mono" dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}
