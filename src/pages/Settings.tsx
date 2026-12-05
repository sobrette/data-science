import { useRef, useState } from 'react';
import { Download, Upload, Trash2 } from 'lucide-react';
import { useApp } from '../state/AppState';
import { exportState, importState, SCHEMA_VERSION } from '../services/storage';
import { Button, Card, CardHeader, PageHeader } from '../components/ui';

export default function Settings() {
  const { state, update, actions } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const download = () => {
    const blob = new Blob([exportState(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `data-science-academy-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const onFile = async (f: File) => {
    try {
      const { state: next } = importState(await f.text());
      actions.replace(next);
      setMsg({ ok: true, text: 'Progress imported successfully.' });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <PageHeader title="Settings & data" description={`All progress is stored locally in this browser (schema v${SCHEMA_VERSION}). Nothing is sent to a server.`} />
      <div className="space-y-4">
        <Card>
          <CardHeader title="Profile & goals" />
          <div className="grid gap-4 p-5 sm:grid-cols-3">
            <label className="text-sm">Display name
              <input value={state.profile.displayName} onChange={(e) => update((s) => ({ ...s, profile: { ...s.profile, displayName: e.target.value } }))} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="text-sm">Daily study goal (minutes)
              <input type="number" min={5} max={480} value={state.goals.dailyMinutes} onChange={(e) => update((s) => ({ ...s, goals: { ...s.goals, dailyMinutes: Math.max(5, Number(e.target.value) || 5) } }))} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="text-sm">Weekly chapter goal
              <input type="number" min={1} max={20} value={state.goals.weeklyChapters} onChange={(e) => update((s) => ({ ...s, goals: { ...s.goals, weeklyChapters: Math.max(1, Number(e.target.value) || 1) } }))} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
            </label>
          </div>
        </Card>
        <Card>
          <CardHeader title="Appearance" />
          <div className="flex gap-2 p-5">
            {(['light', 'dark', 'system'] as const).map((t) => <Button key={t} variant={state.settings.theme === t ? 'primary' : 'secondary'} onClick={() => actions.setTheme(t)}>{t[0].toUpperCase() + t.slice(1)}</Button>)}
          </div>
        </Card>
        <Card>
          <CardHeader title="Export & import progress" subtitle="Move your progress to another browser or keep a backup." />
          <div className="flex flex-wrap gap-2 p-5">
            <Button onClick={download}><Download className="h-4 w-4" /> Export JSON</Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Import JSON</Button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          </div>
          {msg && <p className={`px-5 pb-4 text-sm ${msg.ok ? 'text-emerald-600' : 'text-rose-600'}`} role="status">{msg.text}</p>}
        </Card>
        <Card className="border-rose-200 dark:border-rose-900">
          <CardHeader title="Danger zone" />
          <div className="p-5">
            <Button variant="danger" onClick={() => { if (confirm('Delete ALL progress, notes and settings? Export first if you want a backup.')) actions.reset(); }}><Trash2 className="h-4 w-4" /> Reset all progress</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
