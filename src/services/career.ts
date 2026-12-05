import { CHAPTERS } from '../curriculum/chapters';
import type { AppState } from '../types';
import { chapterStatus, isSatisfied } from './progress';

const done = (s: AppState, phaseIds: string[]) =>
  CHAPTERS.filter((c) => phaseIds.includes(c.phaseId) && !c.optional).every((c) => isSatisfied(chapterStatus(s, c.id)));
const projectsIn = (s: AppState, ids: string[] | null, min: number) =>
  Object.entries(s.projects).filter(([id, p]) => p.status === 'completed' && (!ids || ids.includes(id))).length >= min;

/** Milestones are derived only from recorded activity. */
export const CAREER_MILESTONES: { id: string; label: string; check: (s: AppState) => boolean }[] = [
  { id: 'setup', label: 'Python installed and first script run (Phase 0 complete)', check: (s) => done(s, ['p0']) },
  { id: 'python-core', label: 'Python fundamentals: syntax, collections, functions (Phases 1–3)', check: (s) => done(s, ['p1', 'p2', 'p3']) },
  { id: 'python-pro', label: 'Professional Python: modules, files, testing, OOP (Phases 4–5)', check: (s) => done(s, ['p4', 'p5']) },
  { id: 'first-project', label: 'First portfolio project completed', check: (s) => projectsIn(s, null, 1) },
  { id: 'ds-libs', label: 'Data Science libraries: NumPy, Pandas, visualisation (Phases 6–8)', check: (s) => done(s, ['p6', 'p7', 'p8']) },
  { id: 'analysis-project', label: 'Data analysis project completed', check: (s) => projectsIn(s, ['personal-expense-analysis', 'ecommerce-sales', 'customer-data-cleaning', 'salary-analysis', 'retail-visualization'], 1) },
  { id: 'stats', label: 'Mathematics & statistics foundations (Phases 11–12)', check: (s) => done(s, ['p11', 'p12']) },
  { id: 'ml', label: 'Core machine learning (Phases 14–17)', check: (s) => done(s, ['p14', 'p15', 'p16', 'p17']) },
  { id: 'portfolio', label: 'Portfolio of 3+ completed projects incl. one ML project', check: (s) => projectsIn(s, null, 3) && projectsIn(s, ['house-prices', 'churn', 'segmentation', 'fraud', 'demand-forecasting', 'sentiment', 'recommender'], 1) },
  { id: 'interview', label: 'Confident on 15+ interview questions', check: (s) => Object.values(s.career.interview).filter((v) => v === 'confident').length >= 15 },
];

export const TRANSFERABLE_SKILLS = [
  { id: 'git', label: 'Git & code review', relevance: 'Version notebooks/code, review analyses like code.' },
  { id: 'testing', label: 'Automated testing', relevance: 'Test data pipelines and feature code; validate data.' },
  { id: 'sql', label: 'SQL & relational databases', relevance: 'Most data starts in a warehouse; joins and aggregations transfer directly.' },
  { id: 'apis', label: 'APIs & HTTP', relevance: 'Acquire data from REST APIs; serve models with FastAPI.' },
  { id: 'design', label: 'Software design & OOP', relevance: 'Structure reusable pipelines, transformers and packages.' },
  { id: 'dsa', label: 'Data structures & algorithms', relevance: 'Reason about complexity in data processing and ML.' },
  { id: 'deploy', label: 'Deployment, Docker, CI/CD', relevance: 'MLOps: ship and monitor models reliably.' },
  { id: 'debug', label: 'Production debugging & observability', relevance: 'Diagnose data drift, pipeline failures and model regressions.' },
  { id: 'stakeholders', label: 'Working with product stakeholders', relevance: 'Turn vague questions into measurable problems.' },
];
