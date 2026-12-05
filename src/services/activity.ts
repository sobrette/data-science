import type { AppState, DayActivity } from '../types';
import { addDays, toDateKey } from './spacedRepetition';

const isActive = (d?: DayActivity) => !!d && d.minutes + d.chaptersRead + d.quizzes + d.cards > 0;

/** Consecutive active days ending today (or yesterday, so a streak is not lost before today's study). */
export function currentStreak(activity: AppState['activity'], now = new Date()): number {
  let day = now;
  if (!isActive(activity[toDateKey(day)])) day = addDays(day, -1);
  let streak = 0;
  while (isActive(activity[toDateKey(day)])) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

export function longestStreak(activity: AppState['activity']): number {
  const days = Object.keys(activity).filter((k) => isActive(activity[k])).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of days) {
    if (prev && toDateKey(addDays(new Date(`${prev}T12:00:00`), 1)) === k) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

export function lastNDays(activity: AppState['activity'], n: number, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(now, -(n - 1 - i));
    const key = toDateKey(d);
    return { date: key, ...(activity[key] ?? { minutes: 0, chaptersRead: 0, quizzes: 0, cards: 0 }) };
  });
}

/** Chapters completed in the current ISO-ish week (Monday start). */
export function chaptersCompletedThisWeek(state: AppState, now = new Date()): number {
  const day = (now.getDay() + 6) % 7; // Monday = 0
  const start = toDateKey(addDays(now, -day));
  return Object.values(state.chapters).filter((c) => c.completedAt && toDateKey(new Date(c.completedAt)) >= start).length;
}
