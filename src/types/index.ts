// Core domain types shared across the application.

export type Domain =
  | 'programming'
  | 'python'
  | 'sql'
  | 'math'
  | 'probability'
  | 'statistics'
  | 'data-analysis'
  | 'ml';

export const DOMAINS: Domain[] = [
  'programming',
  'python',
  'sql',
  'math',
  'probability',
  'statistics',
  'data-analysis',
  'ml',
];

export const DOMAIN_LABELS: Record<Domain, string> = {
  programming: 'General programming',
  python: 'Python',
  sql: 'SQL',
  math: 'Mathematics',
  probability: 'Probability',
  statistics: 'Statistics',
  'data-analysis': 'Data analysis',
  ml: 'Machine learning',
};

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** How complete the educational content of a chapter is. */
export type ImplementationStatus = 'complete' | 'planned';

export type Track = 'core' | 'specialization';

export interface Phase {
  id: string;
  number: number;
  title: string;
  description: string;
  track: Track;
}

export interface Chapter {
  id: string;
  phaseId: string;
  title: string;
  summary: string;
  /** Curriculum topics covered (matches the official syllabus list). */
  topics: string[];
  objectives: string[];
  prerequisites: string[];
  difficulty: Difficulty;
  domains: Domain[];
  estimatedMinutes: number;
  status: ImplementationStatus;
  /** Optional specialization chapters are not required for the core pathway. */
  optional?: boolean;
  /** Interactive widgets that are relevant to this chapter. */
  widgets?: string[];
}

/** Learner-facing progress status of a chapter. */
export type ChapterStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'needs-revision'
  | 'provisionally-mastered';

export type QuestionKind =
  | 'syntax'
  | 'concept'
  | 'output'
  | 'debugging'
  | 'code-reading'
  | 'calculation'
  | 'statistics'
  | 'chart'
  | 'comparison'
  | 'scenario';

export interface QuizOption {
  text: string;
  /** Why this option is right or wrong. */
  why: string;
}

export interface QuizQuestion {
  id: string;
  kind: QuestionKind;
  prompt: string;
  code?: string;
  options: QuizOption[];
  correct: number;
  explanation: string;
  /** Heading in the chapter notes that teaches this concept. */
  reference: string;
}

export interface PlacementQuestion {
  id: string;
  domain: Domain;
  prompt: string;
  code?: string;
  options: string[];
  correct: number;
  explanation: string;
  /** Chapters this question provides evidence of mastery for. */
  evidenceFor: string[];
}

export interface QuizAnswer {
  questionId: string;
  chosen: number; // -1 = skipped
  correct: boolean;
}

export interface QuizAttempt {
  id: string;
  chapterId: string;
  at: string;
  score: number; // percentage 0-100
  correctCount: number;
  total: number;
  answers: QuizAnswer[];
}

export interface DomainResult {
  domain: Domain;
  total: number;
  correct: number;
  unknown: number;
  completedAt: string;
}

export interface PlacementState {
  path: 'beginner' | 'assessed' | null;
  /** Latest answer per question id: chosen option index, or -1 for "I don't know". */
  answers: Record<string, number>;
  domainResults: Partial<Record<Domain, DomainResult>>;
  provisionallyMastered: string[];
}

export interface ChapterProgress {
  startedAt?: string;
  completedAt?: string;
  lastVisitedAt?: string;
  readPercent: number;
  minutes: number;
}

export interface FlashcardState {
  ease: number;
  interval: number; // days
  repetitions: number;
  due: string; // ISO date
  lapses: number;
  lastReviewed?: string;
}

export type ProjectStatus = 'not-started' | 'in-progress' | 'completed';

export interface ProjectProgress {
  status: ProjectStatus;
  milestonesDone: string[];
  startedAt?: string;
  completedAt?: string;
  repoUrl?: string;
}

export interface DayActivity {
  minutes: number;
  chaptersRead: number;
  quizzes: number;
  cards: number;
}

export interface HistoryEntry {
  at: string;
  type: 'chapter' | 'quiz' | 'placement' | 'project' | 'flashcards' | 'note' | 'playground';
  ref: string;
  label: string;
}

export interface Note {
  text: string;
  updatedAt: string;
}

export interface AppState {
  version: number;
  profile: {
    onboarded: boolean;
    createdAt: string;
    displayName: string;
  };
  settings: {
    theme: 'light' | 'dark' | 'system';
    sidebarCollapsed: boolean;
  };
  chapters: Record<string, ChapterProgress>;
  quizAttempts: QuizAttempt[];
  placement: PlacementState;
  bookmarks: string[];
  notes: Record<string, Note>;
  flashcards: Record<string, FlashcardState>;
  projects: Record<string, ProjectProgress>;
  activity: Record<string, DayActivity>;
  history: HistoryEntry[];
  goals: { dailyMinutes: number; weeklyChapters: number };
  career: {
    transferableSkills: Record<string, boolean>;
    interview: Record<string, 'practiced' | 'confident'>;
  };
  playground: { code: string; stdin: string };
}
