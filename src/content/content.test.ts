import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHAPTERS, chapterById } from '../curriculum/chapters';
import { PHASES } from '../curriculum/phases';
import { hasLesson, hasQuiz, lessonIds, loadLesson, loadQuiz } from './loader';
import { extractToc, slugFor } from '../lib/markdown';
import { WIDGETS } from '../visualizations/registry';
import { PROJECTS } from './projects';
import { PLACEMENT } from './placement';
import { EXERCISES } from './exercises';

const complete = CHAPTERS.filter((c) => c.status === 'complete');

describe('curriculum registry', () => {
  it('has unique chapter ids and valid phases', () => {
    const ids = CHAPTERS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CHAPTERS) expect(PHASES.some((p) => p.id === c.phaseId)).toBe(true);
  });

  it('only references existing prerequisites that appear earlier in the course', () => {
    const index = new Map(CHAPTERS.map((c, i) => [c.id, i]));
    for (const c of CHAPTERS)
      for (const p of c.prerequisites) {
        expect(chapterById(p), `${c.id} → ${p}`).toBeDefined();
        expect(index.get(p)!, `${c.id} depends on later chapter ${p}`).toBeLessThan(index.get(c.id)!);
      }
  });

  it('only references registered widgets', () => {
    const ids = new Set(WIDGETS.map((w) => w.id));
    for (const c of CHAPTERS) for (const w of c.widgets ?? []) expect(ids.has(w), `${c.id} widget ${w}`).toBe(true);
  });

  it('marks a chapter complete only when its lesson and quiz exist (and vice versa)', () => {
    for (const c of complete) {
      expect(hasLesson(c.id), `lesson for ${c.id}`).toBe(true);
      expect(hasQuiz(c.id), `quiz for ${c.id}`).toBe(true);
    }
    for (const id of lessonIds()) expect(chapterById(id)?.status, `lesson ${id} belongs to a complete chapter`).toBe('complete');
  });
});

describe.each(complete.filter((c) => hasLesson(c.id)).map((c) => [c.id]))('lesson %s', (id) => {
  it('has the required sections and no untagged code fences', async () => {
    const md = (await loadLesson(id))!;
    const headings = extractToc(md).map((t) => t.text.toLowerCase());
    for (const h of ['common mistakes', 'under the hood', 'interview questions', 'summary'])
      expect(headings, `${id} missing "${h}"`).toContain(h);
    const fences = md.split('\n').filter((l) => /^```/.test(l));
    // Opening fences alternate with closing ones; every opening fence must declare a language.
    fences.forEach((f, i) => { if (i % 2 === 0) expect(f.trim().length, `${id}: untagged fence #${i}`).toBeGreaterThan(3); });
    expect(fences.length % 2).toBe(0);
  });

  it('embeds only registered widgets', async () => {
    const md = (await loadLesson(id))!;
    const ids = new Set(WIDGETS.map((w) => w.id));
    for (const m of md.matchAll(/```widget\n([\w-]+)\n```/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  });

  it('references only figures that exist in public/ (rendered by scripts/render_figures.py)', async () => {
    const md = (await loadLesson(id))!;
    const refs = [...md.matchAll(/!\[[^\]]*\]\((\/[^)]+)\)/g), ...md.matchAll(/```plotly\n(\/\S+)\n```/g)].map((m) => m[1]);
    for (const r of refs) expect(existsSync(`public${r}`), `${id}: missing ${r}`).toBe(true);
  });
});

describe.each(complete.filter((c) => hasQuiz(c.id)).map((c) => [c.id]))('quiz %s', (id) => {
  it('is well formed and every reference links to a heading in the notes', async () => {
    const quiz = (await loadQuiz(id))!;
    const md = (await loadLesson(id))!;
    expect(quiz.length).toBeGreaterThanOrEqual(10);
    expect(quiz.length).toBeLessThanOrEqual(20);
    expect(new Set(quiz.map((q) => q.id)).size).toBe(quiz.length);
    for (const q of quiz) {
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(2);
      expect(q.correct, q.id).toBeGreaterThanOrEqual(0);
      expect(q.correct, q.id).toBeLessThan(q.options.length);
      for (const o of q.options) expect(o.why.length, `${q.id} option without explanation`).toBeGreaterThan(5);
      expect(slugFor(md, q.reference), `${q.id} reference "${q.reference}"`).not.toBeNull();
    }
  });
});

describe('supporting content', () => {
  it('projects reference real chapters', () => {
    for (const p of PROJECTS) for (const c of p.prerequisites) expect(chapterById(c), `${p.id} → ${c}`).toBeDefined();
  });
  it('placement questions are valid and Programming questions never grant Python mastery', () => {
    expect(PLACEMENT.length).toBeGreaterThanOrEqual(70);
    for (const q of PLACEMENT) {
      expect(q.correct).toBeLessThan(q.options.length);
      for (const c of q.evidenceFor ?? []) expect(chapterById(c), `${q.id} → ${c}`).toBeDefined();
      if (q.domain === 'programming') expect(q.evidenceFor ?? []).toHaveLength(0);
    }
  });
  it('exercises point at real chapters', () => {
    for (const e of EXERCISES) expect(chapterById(e.chapterId), e.id).toBeDefined();
  });
});
