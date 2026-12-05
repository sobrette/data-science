import type { FlashcardState } from '../types';

/** Self-rating used when reviewing a card (simplified SM-2 grades). */
export type Grade = 'again' | 'hard' | 'good' | 'easy';

const GRADE_Q: Record<Grade, number> = { again: 1, hard: 3, good: 4, easy: 5 };

export const toDateKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const addDays = (d: Date, days: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + days);
  return r;
};

export function newCard(now = new Date()): FlashcardState {
  return { ease: 2.5, interval: 0, repetitions: 0, due: toDateKey(now), lapses: 0 };
}

/**
 * SM-2 scheduling:
 *  - "again" resets repetitions, schedules for tomorrow and records a lapse.
 *  - otherwise intervals grow 1 → 6 → interval × ease days; "hard" shrinks growth, "easy" boosts it.
 *  - ease factor is updated with the SM-2 formula and clamped at 1.3.
 */
export function review(card: FlashcardState, grade: Grade, now = new Date()): FlashcardState {
  const q = GRADE_Q[grade];
  let { ease, interval, repetitions, lapses } = card;
  if (q < 3) {
    repetitions = 0;
    interval = 1;
    lapses += 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.round(interval * ease);
    if (grade === 'hard') interval = Math.max(1, Math.round(interval * 0.8));
    if (grade === 'easy') interval = Math.round(interval * 1.3) || 1;
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return { ease: Math.round(ease * 100) / 100, interval, repetitions, lapses, due: toDateKey(addDays(now, interval)), lastReviewed: now.toISOString() };
}

export function isDue(card: FlashcardState | undefined, now = new Date()): boolean {
  if (!card) return true;
  return card.due <= toDateKey(now);
}
