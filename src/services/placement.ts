import type { Domain, DomainResult, PlacementQuestion } from '../types';

export const IDK = -1;
/** A chapter is provisionally mastered only if at least this many linked questions exist and all are correct. */
export const MIN_EVIDENCE = 2;

export function scoreDomain(domain: Domain, questions: PlacementQuestion[], answers: Record<string, number>, at = new Date()): DomainResult {
  const qs = questions.filter((q) => q.domain === domain);
  let correct = 0;
  let unknown = 0;
  for (const q of qs) {
    const a = answers[q.id];
    if (a === undefined || a === IDK) unknown += 1;
    else if (a === q.correct) correct += 1;
  }
  return { domain, total: qs.length, correct, unknown, completedAt: at.toISOString() };
}

export type ProficiencyBand = 'No evidence' | 'Beginner' | 'Developing' | 'Proficient' | 'Advanced';

export function proficiencyBand(r: DomainResult | undefined): ProficiencyBand {
  if (!r || r.total === 0) return 'No evidence';
  const pct = (r.correct / r.total) * 100;
  if (pct < 40) return 'Beginner';
  if (pct < 65) return 'Developing';
  if (pct < 85) return 'Proficient';
  return 'Advanced';
}

/**
 * Deterministic mastery rule: a chapter becomes "provisionally mastered" when
 *  - at least MIN_EVIDENCE answered questions list it in `evidenceFor`, and
 *  - every one of those questions was answered correctly ("I don't know" counts as not correct).
 * General programming questions never list Python chapters, so Software Engineering experience is recognised
 * as transferable skill without marking Python-specific chapters as mastered.
 */
export function provisionalMastery(questions: PlacementQuestion[], answers: Record<string, number>): string[] {
  const evidence = new Map<string, { total: number; correct: number }>();
  for (const q of questions) {
    if (!(q.id in answers)) continue;
    for (const ch of q.evidenceFor) {
      const e = evidence.get(ch) ?? { total: 0, correct: 0 };
      e.total += 1;
      if (answers[q.id] === q.correct) e.correct += 1;
      evidence.set(ch, e);
    }
  }
  return [...evidence.entries()]
    .filter(([, e]) => e.total >= MIN_EVIDENCE && e.correct === e.total)
    .map(([id]) => id)
    .sort();
}
