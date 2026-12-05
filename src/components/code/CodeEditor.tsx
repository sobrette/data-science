import { useEffect, useState } from 'react';
import Editor, { loader } from '@monaco-editor/react';

/**
 * Monaco editor (loaded from a CDN on first use). If Monaco cannot load (offline, blocked CDN)
 * we fall back to a plain textarea so the playground keeps working.
 */
export function CodeEditor({ value, onChange, onRun, height = 420, dark }: { value: string; onChange: (v: string) => void; onRun?: () => void; height?: number | string; dark: boolean }) {
  const [mode, setMode] = useState<'loading' | 'monaco' | 'fallback'>('loading');

  useEffect(() => {
    let cancelled = false;
    const timeout = window.setTimeout(() => !cancelled && setMode((m) => (m === 'loading' ? 'fallback' : m)), 10000);
    loader
      .init()
      .then(() => !cancelled && setMode('monaco'))
      .catch(() => !cancelled && setMode('fallback'));
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, []);

  if (mode === 'fallback' || mode === 'loading') {
    return (
      <div className="relative" style={{ height }}>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              onRun?.();
            }
            if (e.key === 'Tab') {
              e.preventDefault();
              const t = e.currentTarget;
              const { selectionStart: s, selectionEnd: end } = t;
              const next = `${value.slice(0, s)}    ${value.slice(end)}`;
              onChange(next);
              requestAnimationFrame(() => t.setSelectionRange(s + 4, s + 4));
            }
          }}
          spellCheck={false}
          aria-label="Python code editor"
          className="h-full w-full resize-none bg-slate-950 p-4 font-mono text-[13px] leading-relaxed text-slate-100 outline-none"
        />
        {mode === 'loading' && <span className="absolute right-3 top-2 text-[10px] text-slate-500">loading editor…</span>}
      </div>
    );
  }

  return (
    <Editor
      height={height}
      language="python"
      theme={dark ? 'vs-dark' : 'vs-dark'}
      value={value}
      onChange={(v) => onChange(v ?? '')}
      onMount={(editor, monaco) => {
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => onRun?.());
      }}
      options={{
        fontSize: 13,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        wordWrap: 'on',
        padding: { top: 12 },
        renderWhitespace: 'boundary',
      }}
    />
  );
}
