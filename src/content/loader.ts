import type { QuizQuestion } from '../types';

// Lesson notes are stored as Markdown, separate from UI components, and loaded lazily per chapter.
const lessonModules = import.meta.glob('./lessons/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const quizModules = import.meta.glob('./quizzes/*.ts', { import: 'default' }) as Record<string, () => Promise<QuizQuestion[]>>;

export const hasLesson = (id: string) => `./lessons/${id}.md` in lessonModules;
export const hasQuiz = (id: string) => `./quizzes/${id}.ts` in quizModules;

export async function loadLesson(id: string): Promise<string | null> {
  const loader = lessonModules[`./lessons/${id}.md`];
  return loader ? loader() : null;
}

export async function loadQuiz(id: string): Promise<QuizQuestion[] | null> {
  const loader = quizModules[`./quizzes/${id}.ts`];
  return loader ? loader() : null;
}

export const lessonIds = () => Object.keys(lessonModules).map((k) => k.replace('./lessons/', '').replace('.md', ''));

/** Loads every lesson (used to build the full-text search index on demand). */
export async function loadAllLessons(): Promise<Record<string, string>> {
  const entries = await Promise.all(Object.entries(lessonModules).map(async ([k, fn]) => [k.replace('./lessons/', '').replace('.md', ''), await fn()] as const));
  return Object.fromEntries(entries);
}
