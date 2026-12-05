import { CHAPTERS, chapterById } from '../curriculum/chapters';
import type { AppState, Chapter, ChapterStatus, Domain, QuizAttempt } from '../types';
import { DOMAINS } from '../types';

/** Quiz score (percent) below which a chapter is flagged for revision. */
export const REVISION_THRESHOLD = 70;
/** Quiz score (percent) that automatically marks a chapter complete. */
export const PASS_THRESHOLD = 70;

export type MasteryLevel = 'Needs improvement' | 'Developing' | 'Proficient' | 'Strong understanding';

export function masteryLevel(score: number): MasteryLevel {
  if (score < 50) return 'Needs improvement';
  if (score < 70) return 'Developing';
  if (score < 85) return 'Proficient';
  return 'Strong understanding';
}

export function attemptsFor(state: AppState, chapterId: string): QuizAttempt[] {
  return state.quizAttempts.filter((a) => a.chapterId === chapterId).sort((a, b) => a.at.localeCompare(b.at));
}

export function quizStats(state: AppState, chapterId: string) {
  const attempts = attemptsFor(state, chapterId);
  if (attempts.length === 0) return { attempts: 0, latest: null as number | null, best: null as number | null };
  return {
    attempts: attempts.length,
    latest: attempts[attempts.length - 1].score,
    best: Math.max(...attempts.map((a) => a.score)),
  };
}

/**
 * Deterministic status rules (in priority order):
 * 1. A quiz was taken and the latest score is below 70% → needs revision.
 * 2. The chapter was marked complete → completed.
 * 3. The chapter was started (opened/read) → in progress.
 * 4. The placement assessment proved mastery → provisionally mastered.
 * 5. Otherwise → not started.
 */
export function chapterStatus(state: AppState, chapterId: string): ChapterStatus {
  const { latest } = quizStats(state, chapterId);
  const p = state.chapters[chapterId];
  if (latest !== null && latest < REVISION_THRESHOLD) return 'needs-revision';
  if (p?.completedAt) return 'completed';
  if (p?.startedAt || (p?.readPercent ?? 0) > 0) return 'in-progress';
  if (state.placement.provisionallyMastered.includes(chapterId)) return 'provisionally-mastered';
  return 'not-started';
}

export const isSatisfied = (s: ChapterStatus) => s === 'completed' || s === 'provisionally-mastered';

export function missingPrerequisites(state: AppState, chapter: Chapter): Chapter[] {
  return chapter.prerequisites
    .map((id) => chapterById(id))
    .filter((c): c is Chapter => !!c && !isSatisfied(chapterStatus(state, c.id)));
}

export interface PhaseProgress {
  phaseId: string;
  total: number;
  done: number;
  percent: number;
}

export function phaseProgress(state: AppState, phaseId: string): PhaseProgress {
  const chapters = CHAPTERS.filter((c) => c.phaseId === phaseId);
  const done = chapters.filter((c) => isSatisfied(chapterStatus(state, c.id))).length;
  return { phaseId, total: chapters.length, done, percent: chapters.length ? Math.round((done / chapters.length) * 100) : 0 };
}

export function overallProgress(state: AppState, includeOptional = false) {
  const chapters = CHAPTERS.filter((c) => includeOptional || !c.optional);
  const done = chapters.filter((c) => isSatisfied(chapterStatus(state, c.id))).length;
  return { total: chapters.length, done, percent: Math.round((done / chapters.length) * 100) };
}

export interface DomainProficiency {
  domain: Domain;
  /** Mean of available evidence (quiz best scores + placement score), or null when no evidence exists. */
  score: number | null;
  evidence: number;
  completed: number;
  available: number;
}

/**
 * Proficiency is computed only from real activity:
 * each attempted chapter quiz (best score) in the domain and the placement result for the domain
 * are evidence items; the score is their unweighted mean. No evidence → null ("no data yet").
 */
export function domainProficiency(state: AppState, domain: Domain): DomainProficiency {
  const chapters = CHAPTERS.filter((c) => c.domains.includes(domain));
  const evidence: number[] = [];
  for (const c of chapters) {
    const { best } = quizStats(state, c.id);
    if (best !== null) evidence.push(best);
  }
  const placement = state.placement.domainResults[domain];
  if (placement && placement.total > 0) evidence.push(Math.round((placement.correct / placement.total) * 100));
  return {
    domain,
    score: evidence.length ? Math.round(evidence.reduce((a, b) => a + b, 0) / evidence.length) : null,
    evidence: evidence.length,
    completed: chapters.filter((c) => isSatisfied(chapterStatus(state, c.id))).length,
    available: chapters.length,
  };
}

export const allDomainProficiency = (state: AppState) => DOMAINS.map((d) => domainProficiency(state, d));

/** Questions answered incorrectly in at least `minTimes` quiz attempts. */
export function recurringMistakes(state: AppState, minTimes = 2) {
  const counts = new Map<string, { chapterId: string; questionId: string; wrong: number }>();
  for (const a of state.quizAttempts) {
    for (const ans of a.answers) {
      if (ans.correct) continue;
      const key = `${a.chapterId}::${ans.questionId}`;
      const entry = counts.get(key) ?? { chapterId: a.chapterId, questionId: ans.questionId, wrong: 0 };
      entry.wrong += 1;
      counts.set(key, entry);
    }
  }
  return [...counts.values()].filter((e) => e.wrong >= minTimes).sort((a, b) => b.wrong - a.wrong);
}

export function chapterScoreRanking(state: AppState) {
  const ranked = CHAPTERS.map((c) => ({ chapter: c, ...quizStats(state, c.id) }))
    .filter((r) => r.best !== null)
    .sort((a, b) => (b.best ?? 0) - (a.best ?? 0));
  return {
    strongest: ranked.filter((r) => (r.best ?? 0) >= 85).slice(0, 5),
    weakest: [...ranked].reverse().filter((r) => (r.latest ?? 0) < 70).slice(0, 5),
  };
}
