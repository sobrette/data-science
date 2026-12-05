import { describe, expect, it } from 'vitest';
import type { PlacementQuestion, QuizQuestion } from '../types';
import { CHAPTERS } from '../curriculum/chapters';
import { createDefaultState, exportState, importState, migrate, parseState, SCHEMA_VERSION, saveState, loadState, STORAGE_KEY } from './storage';
import { chapterStatus, masteryLevel, missingPrerequisites, quizStats } from './progress';
import { recommendNext } from './recommendation';
import { prepareQuiz, scoreQuiz, seededRandom, shuffle } from './quiz';
import { IDK, proficiencyBand, provisionalMastery, scoreDomain } from './placement';
import { isDue, newCard, review } from './spacedRepetition';
import { currentStreak, longestStreak } from './activity';
import { search, tokenize, type SearchDoc } from './search';

const day = (iso: string) => new Date(`${iso}T12:00:00`);
const q = (id: string, correct = 1): QuizQuestion => ({
  id, kind: 'concept', prompt: id, reference: 'Summary', correct, explanation: '',
  options: [0, 1, 2, 3].map((i) => ({ text: `o${i}`, why: '' })),
});

describe('storage', () => {
  it('round-trips state through save/load', () => {
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) } as Storage;
    const s = createDefaultState();
    s.bookmarks = ['p1-strings'];
    expect(saveState(s, storage)).toBe(true);
    expect(loadState(storage).state.bookmarks).toEqual(['p1-strings']);
    expect(mem.has(STORAGE_KEY)).toBe(true);
  });

  it('resets corrupted data with a warning and keeps a backup', () => {
    const mem = new Map<string, string>([[STORAGE_KEY, '{not json']]);
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) } as Storage;
    const r = loadState(storage);
    expect(r.warning).toMatch(/reset/);
    expect(r.state.version).toBe(SCHEMA_VERSION);
    expect([...mem.keys()].some((k) => k.startsWith(`${STORAGE_KEY}:backup:`))).toBe(true);
  });

  it('migrates v1 data and discards wrongly typed values', () => {
    const v1 = { version: 1, placement: { scores: { python: 3 }, completedAt: 'x' }, chapters: { a: { readPercent: 150 } }, goals: { dailyMinutes: 'lots' } };
    const migrated = migrate(v1);
    expect(migrated.version).toBe(2);
    const { state } = parseState(JSON.stringify(v1));
    expect(state.chapters.a.readPercent).toBe(100);
    expect(state.chapters.a.minutes).toBe(0);
    expect(state.goals.dailyMinutes).toBe(30);
    expect(state.placement.domainResults).toEqual({});
  });

  it('exports and imports, rejecting foreign files', () => {
    const s = createDefaultState();
    s.notes = { general: { text: 'hello', updatedAt: '2024-01-01T00:00:00Z' } };
    expect(importState(exportState(s)).state.notes).toEqual(s.notes);
    expect(() => importState(JSON.stringify({ app: 'other' }))).toThrow(/Not a Data Science Academy export/);
  });
});

describe('quiz', () => {
  it('scores with skipped questions counted as wrong', () => {
    const qs = [q('a', 1), q('b', 2), q('c', 0)];
    const a = scoreQuiz('ch', qs, { a: 1, b: 0 });
    expect(a.correctCount).toBe(1);
    expect(a.score).toBe(33);
    expect(a.answers[2].chosen).toBe(-1);
  });

  it('shuffles deterministically with a seed and keeps a mapping to original options', () => {
    expect(shuffle([1, 2, 3, 4, 5], seededRandom(1))).toEqual(shuffle([1, 2, 3, 4, 5], seededRandom(1)));
    const prepared = prepareQuiz([q('a'), q('b')], { shuffleQuestions: true, shuffleOptions: true }, seededRandom(7));
    for (const p of prepared) expect([...p.order].sort()).toEqual([0, 1, 2, 3]);
  });

  it('maps scores to mastery bands at 50 / 70 / 85', () => {
    expect([49, 50, 69, 70, 84, 85].map(masteryLevel)).toEqual([
      'Needs improvement', 'Developing', 'Developing', 'Proficient', 'Proficient', 'Strong understanding',
    ]);
  });
});

describe('progress and recommendations', () => {
  const first = CHAPTERS[0];

  it('flags a chapter for revision when the latest score is below 70%', () => {
    const s = createDefaultState();
    s.chapters[first.id] = { completedAt: '2024-01-01T00:00:00Z', readPercent: 100, minutes: 0 };
    s.quizAttempts.push(scoreQuiz(first.id, [q('a'), q('b')], { a: 1 }, new Date('2024-01-02')));
    expect(chapterStatus(s, first.id)).toBe('needs-revision');
    expect(quizStats(s, first.id)).toEqual({ attempts: 1, latest: 50, best: 50 });
    expect(recommendNext(s)?.kind).toBe('revise');
    expect(recommendNext(s)?.chapter.id).toBe(first.id);
  });

  it('recommends the first chapter for a new learner and never locks content', () => {
    const s = createDefaultState();
    const rec = recommendNext(s);
    expect(rec?.chapter.id).toBe(first.id);
    const later = CHAPTERS.find((c) => c.prerequisites.length > 0)!;
    expect(missingPrerequisites(s, later).length).toBeGreaterThan(0); // advisory only: there is no lock API
  });

  it('treats provisionally mastered prerequisites as satisfied', () => {
    const s = createDefaultState();
    const ch = CHAPTERS.find((c) => c.prerequisites.length === 1)!;
    s.placement.provisionallyMastered = [ch.prerequisites[0]];
    expect(missingPrerequisites(s, ch)).toEqual([]);
  });
});

describe('placement', () => {
  const pq = (id: string, domain: PlacementQuestion['domain'], evidenceFor: string[]): PlacementQuestion =>
    ({ id, domain, prompt: id, options: ['a', 'b'], correct: 0, explanation: '', evidenceFor } as PlacementQuestion);
  const bank = [pq('1', 'python', ['x']), pq('2', 'python', ['x']), pq('3', 'python', ['y']), pq('4', 'statistics', [])];

  it('counts "I don\'t know" separately from wrong answers', () => {
    const r = scoreDomain('python', bank, { '1': 0, '2': IDK, '3': 1 });
    expect(r).toMatchObject({ total: 3, correct: 1, unknown: 1 });
    expect(proficiencyBand(r)).toBe('Beginner');
    expect(proficiencyBand(undefined)).toBe('No evidence');
  });

  it('requires at least two correct linked answers for provisional mastery', () => {
    expect(provisionalMastery(bank, { '1': 0, '2': 0, '3': 0 })).toEqual(['x']);
    expect(provisionalMastery(bank, { '1': 0, '2': IDK })).toEqual([]);
  });
});

describe('spaced repetition (SM-2)', () => {
  it('grows intervals 1 → 6 → interval × ease and resets on "again"', () => {
    const now = day('2024-03-01');
    let c = review(newCard(now), 'good', now);
    expect(c.interval).toBe(1);
    c = review(c, 'good', now);
    expect(c.interval).toBe(6);
    c = review(c, 'good', now);
    expect(c.interval).toBe(15);
    c = review(c, 'again', now);
    expect(c).toMatchObject({ interval: 1, repetitions: 0, lapses: 1 });
    expect(c.ease).toBeGreaterThanOrEqual(1.3);
  });

  it('reports due cards by date', () => {
    const c = review(newCard(day('2024-03-01')), 'good', day('2024-03-01'));
    expect(isDue(c, day('2024-03-01'))).toBe(false);
    expect(isDue(c, day('2024-03-02'))).toBe(true);
    expect(isDue(undefined)).toBe(true);
  });
});

describe('activity streaks', () => {
  const act = (k: string) => ({ [k]: { minutes: 10, chaptersRead: 0, quizzes: 0, cards: 0 } });
  const activity = { ...act('2024-05-01'), ...act('2024-05-02'), ...act('2024-05-03'), ...act('2024-05-06') };

  it('computes current and longest streaks from real activity only', () => {
    expect(currentStreak(activity, day('2024-05-06'))).toBe(1);
    expect(currentStreak(activity, day('2024-05-04'))).toBe(3); // yesterday still counts
    expect(currentStreak(activity, day('2024-05-05'))).toBe(0);
    expect(longestStreak(activity)).toBe(3);
    expect(longestStreak({})).toBe(0);
  });
});

describe('search', () => {
  const docs = [
    { id: '1', kind: 'chapter', title: 'NumPy broadcasting', body: 'shapes align from the right', url: '/a' },
    { id: '2', kind: 'glossary', title: 'Broadcast', keywords: 'numpy', body: '', url: '/b' },
    { id: '3', kind: 'chapter', title: 'Strings', body: 'f-strings', url: '/c' },
  ] satisfies SearchDoc[];

  it('requires every token and ranks title matches first', () => {
    expect(tokenize('NumPy  Broadcasting!')).toEqual(['numpy', 'broadcasting']);
    const hits = search('numpy broadcast', docs);
    expect(hits.map((h) => h.doc.id)).toEqual(['1', '2']);
    expect(search('', docs)).toEqual([]);
  });
});
