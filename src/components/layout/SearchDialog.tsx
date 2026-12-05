import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Briefcase, FileText, Hash, Library, Loader2, NotebookPen, Search, X } from 'lucide-react';
import { CHAPTERS, chapterById } from '../../curriculum/chapters';
import { loadAllLessons } from '../../content/loader';
import { REFERENCES } from '../../content/reference';
import { GLOSSARY } from '../../content/glossary';
import { PROJECTS } from '../../content/projects';
import { search, type SearchDoc } from '../../services/search';
import { useApp } from '../../state/AppState';
import { slugFor, stripMarkdown } from '../../lib/markdown';

const ICONS: Record<SearchDoc['kind'], typeof BookOpen> = {
  chapter: BookOpen, lesson: FileText, reference: Library, glossary: Hash, project: Briefcase, note: NotebookPen, flashcard: Hash, page: Hash,
};
const KIND_LABEL: Record<SearchDoc['kind'], string> = {
  chapter: 'Chapter', lesson: 'Lesson text', reference: 'Reference', glossary: 'Glossary', project: 'Project', note: 'Your note', flashcard: 'Flashcard', page: 'Page',
};

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [lessons, setLessons] = useState<Record<string, string> | null>(null);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 10);
    if (!lessons) loadAllLessons().then(setLessons);
  }, [open, lessons]);

  const docs = useMemo<SearchDoc[]>(() => {
    const d: SearchDoc[] = CHAPTERS.map((c) => ({
      id: c.id, kind: 'chapter', title: c.title, keywords: `${c.topics.join(' ')} ${c.summary}`, body: c.objectives.join('. '), url: `/chapter/${c.id}`,
    }));
    if (lessons) {
      for (const [id, md] of Object.entries(lessons)) {
        const ch = chapterById(id);
        if (ch) d.push({ id: `lesson-${id}`, kind: 'lesson', title: ch.title, body: stripMarkdown(md), url: `/chapter/${id}` });
      }
    }
    for (const r of REFERENCES) d.push({ id: r.id, kind: 'reference', title: r.title, keywords: r.category, body: stripMarkdown(r.content), url: `/reference/${r.id}` });
    const glossaryMd = REFERENCES.find((r) => r.id === 'glossary')?.content ?? '';
    for (const g of GLOSSARY) d.push({ id: `g-${g.term}`, kind: 'glossary', title: g.term, body: g.definition, url: `/reference/glossary#${slugFor(glossaryMd, g.term) ?? ''}` });
    for (const p of PROJECTS) d.push({ id: p.id, kind: 'project', title: p.title, keywords: `${p.category} ${p.skills.join(' ')}`, body: p.summary, url: `/projects/${p.id}` });
    for (const [key, n] of Object.entries(state.notes)) {
      const ch = chapterById(key);
      d.push({ id: `note-${key}`, kind: 'note', title: ch ? `Note: ${ch.title}` : 'General note', body: n.text, url: ch ? `/chapter/${key}` : '/notes' });
    }
    return d;
  }, [lessons, state.notes]);

  const hits = useMemo(() => search(q, docs, 25), [q, docs]);
  useEffect(() => setActive(0), [q]);

  if (!open) return null;

  const go = (url: string) => {
    onClose();
    setQ('');
    navigate(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-[10vh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 dark:border-slate-700">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === 'Enter' && hits[active]) go(hits[active].doc.url);
            }}
            placeholder="Try “list comprehension”, “loc vs iloc”, “virtual environment”…"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            aria-label="Search query"
          />
          {!lessons && <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-label="Loading lesson index" />}
          <button onClick={onClose} aria-label="Close search" className="rounded p-1 text-slate-400 hover:text-slate-700"><X className="h-4 w-4" /></button>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto p-2">
          {q && hits.length === 0 && <li className="px-3 py-8 text-center text-sm text-slate-500">No results for “{q}”.</li>}
          {!q && <li className="px-3 py-6 text-center text-sm text-slate-500">Search across every chapter, lesson, reference sheet, glossary term, project and your notes.</li>}
          {hits.map((h, i) => {
            const Icon = ICONS[h.doc.kind];
            return (
              <li key={h.doc.id}>
                <button
                  onClick={() => go(h.doc.url)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left ${i === active ? 'bg-brand-50 dark:bg-brand-950/50' : ''}`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">{h.doc.title}</span>
                    <span className="text-[11px] uppercase tracking-wide text-slate-400">{KIND_LABEL[h.doc.kind]}</span>
                    {h.snippet && <span className="mt-0.5 line-clamp-2 block text-xs text-slate-500 dark:text-slate-400">{h.snippet}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
