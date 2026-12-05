import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ScrollToTop } from './components/layout/ScrollToTop';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Curriculum = lazy(() => import('./pages/Curriculum'));
const ChapterReader = lazy(() => import('./pages/ChapterReader'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const Playground = lazy(() => import('./pages/Playground'));
const Lab = lazy(() => import('./pages/Lab'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Assessment = lazy(() => import('./pages/Assessment'));
const Flashcards = lazy(() => import('./pages/Flashcards'));
const Interview = lazy(() => import('./pages/Interview'));
const Reference = lazy(() => import('./pages/Reference'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Career = lazy(() => import('./pages/Career'));
const Notes = lazy(() => import('./pages/Notes'));
const SettingsPage = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Loading = () => (
  <div className="flex h-64 items-center justify-center text-sm text-slate-500" role="status">
    Loading…
  </div>
);

export function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="welcome" element={<Onboarding />} />
            <Route path="curriculum" element={<Curriculum />} />
            <Route path="chapter/:id" element={<ChapterReader />} />
            <Route path="quiz/:id" element={<QuizPage />} />
            <Route path="playground" element={<Playground />} />
            <Route path="lab" element={<Lab />} />
            <Route path="lab/:widget" element={<Lab />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="assessment" element={<Assessment />} />
            <Route path="assessment/:domain" element={<Assessment />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="interview" element={<Interview />} />
            <Route path="reference" element={<Reference />} />
            <Route path="reference/:id" element={<Reference />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="career" element={<Career />} />
            <Route path="notes" element={<Notes />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
