import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock, NotebookPen, Trash2 } from 'lucide-react';
import { useApp } from '../state/AppState';
import { chapterById } from '../curriculum/chapters';
import { Button, Card, CardHeader, EmptyState, PageHeader } from '../components/ui';

export default function Notes() {
  const { state, actions } = useApp();
  const [draft, setDraft] = useState(state.notes['general']?.text ?? '');
  const notes = Object.entries(state.notes).filter(([k]) => k !== 'general').sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt));
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader title="Notes, bookmarks & history" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Scratchpad" subtitle="General notes, saved automatically" icon={<NotebookPen className="h-4 w-4" />} />
            <textarea value={draft} onChange={(e) => { setDraft(e.target.value); actions.setNote('general', e.target.value); }} className="h-40 w-full resize-y border-0 bg-transparent p-4 font-mono text-sm outline-none" placeholder="Anything you want to remember…" aria-label="General notes" />
          </Card>
          <Card>
            <CardHeader title={`Chapter notes (${notes.length})`} />
            {notes.length === 0 ? <EmptyState title="No chapter notes yet">Use “My notes” in any chapter.</EmptyState> : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {notes.map(([k, n]) => (
                  <li key={k} className="px-5 py-3">
                    <div className="flex items-center justify-between">
                      <Link to={`/chapter/${k}`} className="text-sm font-medium hover:text-brand-600">{chapterById(k)?.title ?? k}</Link>
                      <Button size="sm" variant="ghost" onClick={() => actions.setNote(k, '')} title="Delete note"><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-400">{n.text}</p>
                    <div className="mt-1 text-[11px] text-slate-400">Updated {new Date(n.updatedAt).toLocaleString()}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title={`Bookmarks (${state.bookmarks.length})`} icon={<Bookmark className="h-4 w-4" />} />
            {state.bookmarks.length === 0 ? <EmptyState title="No bookmarks" /> : (
              <ul className="p-3">{state.bookmarks.map((b) => <li key={b} className="flex items-center justify-between gap-2 rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"><Link to={`/chapter/${b}`} className="truncate text-sm">{chapterById(b)?.title ?? b}</Link><button onClick={() => actions.toggleBookmark(b)} aria-label="Remove bookmark" className="text-slate-400 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button></li>)}</ul>
            )}
          </Card>
          <Card>
            <CardHeader title="Learning history" icon={<Clock className="h-4 w-4" />} />
            {state.history.length === 0 ? <EmptyState title="No activity yet" /> : (
              <ul className="max-h-[480px] overflow-y-auto p-3 text-sm">
                {state.history.slice(0, 100).map((h, i) => (
                  <li key={i} className="border-b border-slate-100 py-2 last:border-0 dark:border-slate-800">
                    <div className="truncate">{h.label}</div>
                    <div className="text-[11px] text-slate-400">{h.type} · {new Date(h.at).toLocaleString()}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
