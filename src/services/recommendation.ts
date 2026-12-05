import { CHAPTERS } from '../curriculum/chapters';
import type { AppState, Chapter } from '../types';
import { chapterStatus, isSatisfied, missingPrerequisites, quizStats } from './progress';

export interface Recommendation {
  chapter: Chapter;
  reason: string;
  kind: 'revise' | 'continue' | 'next' | 'done';
}

/**
 * Transparent, deterministic recommendation engine.
 *
 * Order of preference:
 *  1. A chapter flagged "needs revision" (lowest latest quiz score first).
 *  2. A chapter already in progress (most recently visited first) whose prerequisites are satisfied.
 *  3. The first not-started chapter in curriculum order whose prerequisites are all satisfied
 *     (completed or provisionally mastered). Optional specialisations are skipped in the core path.
 *     Chapters without written content are still recommended (the learner sees the outline) only after
 *     every chapter with written content that is unlocked has been completed.
 */
export function recommendNext(state: AppState): Recommendation | null {
  const statuses = new Map(CHAPTERS.map((c) => [c.id, chapterStatus(state, c.id)]));

  const revise = CHAPTERS.filter((c) => statuses.get(c.id) === 'needs-revision')
    .map((c) => ({ c, latest: quizStats(state, c.id).latest ?? 0 }))
    .sort((a, b) => a.latest - b.latest);
  if (revise.length) {
    return {
      chapter: revise[0].c,
      kind: 'revise',
      reason: `Your latest quiz score here was ${revise[0].latest}%. Revising it (target ≥ 70%) strengthens later chapters that build on it.`,
    };
  }

  const inProgress = CHAPTERS.filter((c) => statuses.get(c.id) === 'in-progress' && missingPrerequisites(state, c).length === 0).sort(
    (a, b) => (state.chapters[b.id]?.lastVisitedAt ?? '').localeCompare(state.chapters[a.id]?.lastVisitedAt ?? ''),
  );
  if (inProgress.length) {
    const pct = state.chapters[inProgress[0].id]?.readPercent ?? 0;
    return { chapter: inProgress[0], kind: 'continue', reason: `You have read about ${pct}% of this chapter. Finish it and take the quiz.` };
  }

  const ready = (c: Chapter) => !c.optional && statuses.get(c.id) === 'not-started' && missingPrerequisites(state, c).length === 0;
  const nextWritten = CHAPTERS.find((c) => c.status === 'complete' && ready(c));
  const next = nextWritten ?? CHAPTERS.find(ready);
  if (next) {
    const prereqText = next.prerequisites.length
      ? 'All of its prerequisites are complete or provisionally mastered.'
      : 'It has no prerequisites — the natural starting point.';
    return { chapter: next, kind: 'next', reason: `Next in the core pathway. ${prereqText}` };
  }

  const firstOpen = CHAPTERS.find((c) => !isSatisfied(statuses.get(c.id)!));
  if (firstOpen) {
    return { chapter: firstOpen, kind: 'next', reason: 'Earliest chapter you have not yet completed.' };
  }
  return null;
}

/** Up to `limit` upcoming chapters along the core path (for the roadmap widget). */
export function upcomingPath(state: AppState, limit = 6): Chapter[] {
  return CHAPTERS.filter((c) => !c.optional && !isSatisfied(chapterStatus(state, c.id))).slice(0, limit);
}

/** Revision suggestions: needs-revision chapters, then completed chapters with a best score below 85%. */
export function revisionSuggestions(state: AppState, limit = 5) {
  const items = CHAPTERS.map((c) => ({ chapter: c, status: chapterStatus(state, c.id), ...quizStats(state, c.id) }));
  const flagged = items.filter((i) => i.status === 'needs-revision');
  const shaky = items.filter((i) => i.status === 'completed' && i.best !== null && i.best < 85);
  const untested = items.filter((i) => i.status === 'completed' && i.best === null && i.chapter.status === 'complete');
  return [
    ...flagged.map((i) => ({ ...i, why: `Latest quiz ${i.latest}% (below 70%)` })),
    ...shaky.map((i) => ({ ...i, why: `Best quiz ${i.best}% — not yet "strong"` })),
    ...untested.map((i) => ({ ...i, why: 'Marked complete but quiz not taken' })),
  ].slice(0, limit);
}
