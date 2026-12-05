import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppState, DayActivity, HistoryEntry, QuizAttempt } from '../types';
import { createDefaultState, loadState, saveState } from '../services/storage';
import { PASS_THRESHOLD } from '../services/progress';
import { newCard, review, toDateKey, type Grade } from '../services/spacedRepetition';

type Updater = (s: AppState) => AppState;

interface Ctx {
  state: AppState;
  warning?: string;
  dismissWarning: () => void;
  update: (fn: Updater) => void;
  actions: ReturnType<typeof buildActions>;
}

const AppStateContext = createContext<Ctx | null>(null);

const emptyDay = (): DayActivity => ({ minutes: 0, chaptersRead: 0, quizzes: 0, cards: 0 });

export function bumpActivity(s: AppState, field: keyof DayActivity, by = 1, now = new Date()): AppState {
  const key = toDateKey(now);
  const day = { ...(s.activity[key] ?? emptyDay()) };
  day[field] += by;
  return { ...s, activity: { ...s.activity, [key]: day } };
}

export function addHistory(s: AppState, entry: Omit<HistoryEntry, 'at'>, now = new Date()): AppState {
  const first = s.history[0];
  // Collapse repeated visits to the same item within 30 minutes.
  if (first && first.type === entry.type && first.ref === entry.ref && now.getTime() - new Date(first.at).getTime() < 30 * 60_000) {
    return { ...s, history: [{ ...first, at: now.toISOString() }, ...s.history.slice(1)] };
  }
  return { ...s, history: [{ ...entry, at: now.toISOString() }, ...s.history].slice(0, 300) };
}

/** Pure state transitions — exported for unit tests. */
export const transitions = {
  visitChapter(s: AppState, chapterId: string, title: string, now = new Date()): AppState {
    const prev = s.chapters[chapterId] ?? { readPercent: 0, minutes: 0 };
    const firstVisitToday = !prev.lastVisitedAt || toDateKey(new Date(prev.lastVisitedAt)) !== toDateKey(now);
    let next: AppState = {
      ...s,
      chapters: { ...s.chapters, [chapterId]: { ...prev, startedAt: prev.startedAt ?? now.toISOString(), lastVisitedAt: now.toISOString() } },
    };
    if (firstVisitToday) next = bumpActivity(next, 'chaptersRead', 1, now);
    return addHistory(next, { type: 'chapter', ref: chapterId, label: title }, now);
  },
  setReadPercent(s: AppState, chapterId: string, pct: number): AppState {
    const prev = s.chapters[chapterId] ?? { readPercent: 0, minutes: 0 };
    const rounded = Math.min(100, Math.round(pct));
    if (rounded <= prev.readPercent) return s;
    return { ...s, chapters: { ...s.chapters, [chapterId]: { ...prev, readPercent: rounded } } };
  },
  addStudyMinute(s: AppState, chapterId: string | null, now = new Date()): AppState {
    let next = bumpActivity(s, 'minutes', 1, now);
    if (chapterId) {
      const prev = next.chapters[chapterId] ?? { readPercent: 0, minutes: 0 };
      next = { ...next, chapters: { ...next.chapters, [chapterId]: { ...prev, minutes: prev.minutes + 1 } } };
    }
    return next;
  },
  setCompleted(s: AppState, chapterId: string, done: boolean, now = new Date()): AppState {
    const prev = s.chapters[chapterId] ?? { readPercent: 0, minutes: 0 };
    return {
      ...s,
      chapters: {
        ...s.chapters,
        [chapterId]: { ...prev, startedAt: prev.startedAt ?? now.toISOString(), completedAt: done ? now.toISOString() : undefined },
      },
    };
  },
  recordQuiz(s: AppState, attempt: QuizAttempt, title: string): AppState {
    let next: AppState = { ...s, quizAttempts: [...s.quizAttempts, attempt] };
    if (attempt.score >= PASS_THRESHOLD && !next.chapters[attempt.chapterId]?.completedAt) {
      next = transitions.setCompleted(next, attempt.chapterId, true, new Date(attempt.at));
    }
    next = bumpActivity(next, 'quizzes', 1, new Date(attempt.at));
    return addHistory(next, { type: 'quiz', ref: attempt.chapterId, label: `${title} quiz — ${attempt.score}%` }, new Date(attempt.at));
  },
  reviewCard(s: AppState, cardId: string, grade: Grade, now = new Date()): AppState {
    const card = s.flashcards[cardId] ?? newCard(now);
    const next = { ...s, flashcards: { ...s.flashcards, [cardId]: review(card, grade, now) } };
    return bumpActivity(next, 'cards', 1, now);
  },
};

function buildActions(update: (fn: Updater) => void) {
  return {
    visitChapter: (id: string, title: string) => update((s) => transitions.visitChapter(s, id, title)),
    setReadPercent: (id: string, pct: number) => update((s) => transitions.setReadPercent(s, id, pct)),
    addStudyMinute: (id: string | null) => update((s) => transitions.addStudyMinute(s, id)),
    setCompleted: (id: string, done: boolean) => update((s) => transitions.setCompleted(s, id, done)),
    recordQuiz: (attempt: QuizAttempt, title: string) => update((s) => transitions.recordQuiz(s, attempt, title)),
    reviewCard: (id: string, grade: Grade) => update((s) => transitions.reviewCard(s, id, grade)),
    toggleBookmark: (id: string) =>
      update((s) => ({ ...s, bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter((b) => b !== id) : [...s.bookmarks, id] })),
    setNote: (key: string, text: string) =>
      update((s) => {
        const notes = { ...s.notes };
        if (text.trim()) notes[key] = { text, updatedAt: new Date().toISOString() };
        else delete notes[key];
        return { ...s, notes };
      }),
    setTheme: (theme: AppState['settings']['theme']) => update((s) => ({ ...s, settings: { ...s.settings, theme } })),
    toggleSidebar: () => update((s) => ({ ...s, settings: { ...s.settings, sidebarCollapsed: !s.settings.sidebarCollapsed } })),
    log: (entry: Omit<HistoryEntry, 'at'>) => update((s) => addHistory(s, entry)),
    reset: () => update(() => createDefaultState()),
    replace: (next: AppState) => update(() => next),
  };
}

export function AppStateProvider({ children, initial }: { children: ReactNode; initial?: AppState }) {
  const [{ state, warning }, setAll] = useState(() => (initial ? { state: initial, warning: undefined } : loadState()));
  const [dismissed, setDismissed] = useState(false);
  const timer = useRef<number>();

  const update = useCallback(
    (fn: Updater) =>
      setAll((prev) => {
        const next = fn(prev.state);
        return next === prev.state ? prev : { ...prev, state: next };
      }),
    [],
  );
  const actions = useMemo(() => buildActions(update), [update]);

  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveState(state), 250);
  }, [state]);

  // Flush on unload so the last change is never lost.
  useEffect(() => {
    const flush = () => saveState(state);
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, [state]);

  // Theme application.
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = state.settings.theme === 'dark' || (state.settings.theme === 'system' && !!mq?.matches);
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [state.settings.theme]);

  const value = useMemo<Ctx>(
    () => ({ state, warning: dismissed ? undefined : warning, dismissWarning: () => setDismissed(true), update, actions }),
    [state, warning, dismissed, update, actions],
  );
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useApp must be used inside AppStateProvider');
  return ctx;
}

