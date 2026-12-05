import type { QuizAnswer, QuizAttempt, QuizQuestion } from '../types';

/** Deterministic PRNG (mulberry32) so shuffles can be reproduced in tests. */
export function seededRandom(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A question as presented: options possibly shuffled, with a map back to original indices. */
export interface PresentedQuestion extends QuizQuestion {
  /** order[displayIndex] = original option index */
  order: number[];
}

export function prepareQuiz(questions: QuizQuestion[], opts: { shuffleQuestions: boolean; shuffleOptions: boolean }, rand: () => number = Math.random): PresentedQuestion[] {
  const qs = opts.shuffleQuestions ? shuffle(questions, rand) : [...questions];
  return qs.map((q) => {
    const idx = q.options.map((_, i) => i);
    return { ...q, order: opts.shuffleOptions ? shuffle(idx, rand) : idx };
  });
}

/**
 * Score a quiz. `responses` maps question id → ORIGINAL option index (or -1/undefined when skipped).
 * Skipped questions count as incorrect. Score is rounded to the nearest whole percent.
 */
export function scoreQuiz(chapterId: string, questions: QuizQuestion[], responses: Record<string, number | undefined>, at = new Date()): QuizAttempt {
  const answers: QuizAnswer[] = questions.map((q) => {
    const chosen = responses[q.id] ?? -1;
    return { questionId: q.id, chosen, correct: chosen === q.correct };
  });
  const correctCount = answers.filter((a) => a.correct).length;
  return {
    id: `${chapterId}-${at.getTime()}`,
    chapterId,
    at: at.toISOString(),
    score: questions.length ? Math.round((correctCount / questions.length) * 100) : 0,
    correctCount,
    total: questions.length,
    answers,
  };
}
