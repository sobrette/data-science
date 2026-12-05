import type { AppState } from '../types';

export const STORAGE_KEY = 'dsa:state';
export const SCHEMA_VERSION = 2;

export const STARTER_CODE = `# Welcome to the Python playground!
# This code runs in your browser using Pyodide (CPython compiled to WebAssembly).

transactions = [120.50, 89.99, 15.00, 230.75, 42.10]

total = sum(transactions)
average = total / len(transactions)

print(f"Number of transactions: {len(transactions)}")
print(f"Total spent: {total:.2f}")
print(f"Average transaction: {average:.2f}")
`;

export function createDefaultState(now = new Date()): AppState {
  return {
    version: SCHEMA_VERSION,
    profile: { onboarded: false, createdAt: now.toISOString(), displayName: '' },
    settings: { theme: 'system', sidebarCollapsed: false },
    chapters: {},
    quizAttempts: [],
    placement: { path: null, answers: {}, domainResults: {}, provisionallyMastered: [] },
    bookmarks: [],
    notes: {},
    flashcards: {},
    projects: {},
    activity: {},
    history: [],
    goals: { dailyMinutes: 30, weeklyChapters: 2 },
    career: { transferableSkills: {}, interview: {} },
    playground: { code: STARTER_CODE, stdin: '' },
  };
}

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Migrations upgrade older persisted shapes step by step.
 * v1 → v2: `placement.completedAt` + flat `placement.scores` were replaced by per-domain `domainResults`,
 *          and chapters gained a `minutes` counter.
 */
export function migrate(raw: Json): Json {
  let data = { ...raw };
  let version = typeof data.version === 'number' ? data.version : 1;
  if (version < 2) {
    const placement = isObj(data.placement) ? { ...data.placement } : {};
    if (!isObj(placement.domainResults)) placement.domainResults = {};
    delete placement.scores;
    delete placement.completedAt;
    data.placement = placement;
    if (isObj(data.chapters)) {
      const chapters: Json = {};
      for (const [k, v] of Object.entries(data.chapters)) {
        chapters[k] = isObj(v) ? { minutes: 0, ...v } : v;
      }
      data.chapters = chapters;
    }
    version = 2;
  }
  data.version = version;
  return data;
}

/** Merge persisted data over defaults, discarding values of the wrong type. */
export function sanitize(input: Json): AppState {
  const d = createDefaultState();
  const pick = <T>(value: unknown, fallback: T, check: (v: unknown) => boolean): T => (check(value) ? (value as T) : fallback);

  const profile = isObj(input.profile) ? input.profile : {};
  const settings = isObj(input.settings) ? input.settings : {};
  const placement = isObj(input.placement) ? input.placement : {};
  const goals = isObj(input.goals) ? input.goals : {};
  const career = isObj(input.career) ? input.career : {};
  const playground = isObj(input.playground) ? input.playground : {};

  const chapters: AppState['chapters'] = {};
  if (isObj(input.chapters)) {
    for (const [id, v] of Object.entries(input.chapters)) {
      if (!isObj(v)) continue;
      chapters[id] = {
        startedAt: typeof v.startedAt === 'string' ? v.startedAt : undefined,
        completedAt: typeof v.completedAt === 'string' ? v.completedAt : undefined,
        lastVisitedAt: typeof v.lastVisitedAt === 'string' ? v.lastVisitedAt : undefined,
        readPercent: typeof v.readPercent === 'number' ? Math.max(0, Math.min(100, v.readPercent)) : 0,
        minutes: typeof v.minutes === 'number' ? v.minutes : 0,
      };
    }
  }

  const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  const isStr = (v: unknown) => typeof v === 'string';

  return {
    version: SCHEMA_VERSION,
    profile: {
      onboarded: pick(profile.onboarded, d.profile.onboarded, (v) => typeof v === 'boolean'),
      createdAt: pick(profile.createdAt, d.profile.createdAt, isStr),
      displayName: pick(profile.displayName, '', isStr),
    },
    settings: {
      theme: pick(settings.theme, d.settings.theme, (v) => v === 'light' || v === 'dark' || v === 'system'),
      sidebarCollapsed: pick(settings.sidebarCollapsed, false, (v) => typeof v === 'boolean'),
    },
    chapters,
    quizAttempts: Array.isArray(input.quizAttempts)
      ? (input.quizAttempts.filter((a) => isObj(a) && isStr(a.chapterId) && isNum(a.score) && Array.isArray(a.answers)) as unknown as AppState['quizAttempts'])
      : [],
    placement: {
      path: pick(placement.path, null, (v) => v === 'beginner' || v === 'assessed' || v === null),
      answers: pick(placement.answers, {}, isObj),
      domainResults: pick(placement.domainResults, {}, isObj),
      provisionallyMastered: Array.isArray(placement.provisionallyMastered) ? placement.provisionallyMastered.filter(isStr) as string[] : [],
    },
    bookmarks: Array.isArray(input.bookmarks) ? (input.bookmarks.filter(isStr) as string[]) : [],
    notes: pick(input.notes, {}, isObj),
    flashcards: pick(input.flashcards, {}, isObj),
    projects: pick(input.projects, {}, isObj),
    activity: pick(input.activity, {}, isObj),
    history: Array.isArray(input.history) ? (input.history.filter(isObj) as unknown as AppState['history']).slice(0, 300) : [],
    goals: {
      dailyMinutes: pick(goals.dailyMinutes, d.goals.dailyMinutes, isNum),
      weeklyChapters: pick(goals.weeklyChapters, d.goals.weeklyChapters, isNum),
    },
    career: {
      transferableSkills: pick(career.transferableSkills, {}, isObj),
      interview: pick(career.interview, {}, isObj),
    },
    playground: {
      code: pick(playground.code, d.playground.code, isStr),
      stdin: pick(playground.stdin, '', isStr),
    },
  };
}

export interface LoadResult {
  state: AppState;
  warning?: string;
}

/** Parse a serialised state string; never throws. */
export function parseState(raw: string | null): LoadResult {
  if (!raw) return { state: createDefaultState() };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObj(parsed)) throw new Error('State is not an object');
    if (typeof parsed.version === 'number' && parsed.version > SCHEMA_VERSION) {
      return { state: sanitize(parsed), warning: 'Your saved progress was created by a newer version of the app. Unknown fields were ignored.' };
    }
    return { state: sanitize(migrate(parsed)) };
  } catch {
    return {
      state: createDefaultState(),
      warning: 'Saved progress could not be read and was reset. A backup copy of the corrupted data was kept in local storage.',
    };
  }
}

export function loadState(storage: Storage = window.localStorage): LoadResult {
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { state: createDefaultState(), warning: 'Local storage is unavailable, so progress will not be saved.' };
  }
  const result = parseState(raw);
  if (result.warning && raw) {
    try {
      storage.setItem(`${STORAGE_KEY}:backup:${Date.now()}`, raw);
    } catch {
      /* ignore quota errors */
    }
  }
  return result;
}

export function saveState(state: AppState, storage: Storage = window.localStorage): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function exportState(state: AppState): string {
  return JSON.stringify({ exportedAt: new Date().toISOString(), app: 'data-science-academy', ...state }, null, 2);
}

export function importState(json: string): LoadResult {
  try {
    const parsed = JSON.parse(json);
    if (!isObj(parsed) || (parsed.app !== undefined && parsed.app !== 'data-science-academy')) {
      throw new Error('Not a Data Science Academy export');
    }
    delete parsed.app;
    delete parsed.exportedAt;
    return { state: sanitize(migrate(parsed)) };
  } catch (e) {
    throw new Error(`Import failed: ${(e as Error).message}`);
  }
}
