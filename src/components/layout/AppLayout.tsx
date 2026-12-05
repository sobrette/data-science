import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3, BookMarked, BookOpen, Briefcase, ChevronsLeft, ChevronsRight, Code2, FlaskConical, GraduationCap, Layers,
  LayoutDashboard, Library, Menu, MessagesSquare, Moon, NotebookPen, Settings, Sun, Target, X, ClipboardCheck, Monitor,
} from 'lucide-react';
import { useApp } from '../../state/AppState';
import { SearchDialog } from './SearchDialog';
import { currentStreak } from '../../services/activity';

const NAV = [
  { section: 'Learn', items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/curriculum', label: 'Curriculum', icon: BookOpen },
    { to: '/playground', label: 'Python Playground', icon: Code2 },
    { to: '/lab', label: 'Data Science Lab', icon: FlaskConical },
    { to: '/projects', label: 'Projects', icon: Briefcase },
  ]},
  { section: 'Practise', items: [
    { to: '/assessment', label: 'Assessments', icon: ClipboardCheck },
    { to: '/flashcards', label: 'Flashcards', icon: Layers },
    { to: '/interview', label: 'Interview Prep', icon: MessagesSquare },
    { to: '/reference', label: 'Reference', icon: Library },
  ]},
  { section: 'You', items: [
    { to: '/analytics', label: 'Progress Analytics', icon: BarChart3 },
    { to: '/career', label: 'Career Transition', icon: Target },
    { to: '/notes', label: 'Notes & Bookmarks', icon: NotebookPen },
    { to: '/settings', label: 'Settings & Data', icon: Settings },
  ]},
];

export function AppLayout() {
  const { state, actions, warning, dismissWarning } = useApp();
  const collapsed = state.settings.sidebarCollapsed;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const streak = currentStreak(state.activity);

  useEffect(() => setMobileOpen(false), [location.pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const nextTheme = state.settings.theme === 'light' ? 'dark' : state.settings.theme === 'dark' ? 'system' : 'light';
  const ThemeIcon = state.settings.theme === 'light' ? Sun : state.settings.theme === 'dark' ? Moon : Monitor;

  const sidebar = (isMobile: boolean) => (
    <nav aria-label="Main navigation" className="flex h-full flex-col">
      <div className={`flex h-14 items-center gap-2 border-b border-slate-200 px-4 dark:border-slate-800 ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
          <GraduationCap className="h-5 w-5" />
        </div>
        {(!collapsed || isMobile) && (
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">Data Science Academy</div>
            <div className="text-[11px] text-slate-500">Python → Data Scientist</div>
          </div>
        )}
        {isMobile && (
          <button className="ml-auto rounded p-1 text-slate-500" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-3">
        {NAV.map((group) => (
          <div key={group.section} className="mb-4">
            {(!collapsed || isMobile) && <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.section}</div>}
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={collapsed && !isMobile ? label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed && !isMobile ? 'justify-center' : ''} ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </div>
      {!isMobile && (
        <button
          onClick={actions.toggleSidebar}
          className="flex items-center gap-2 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 hover:text-slate-900 dark:border-slate-800 dark:hover:text-white"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronsRight className="mx-auto h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" /> Collapse</>}
        </button>
      )}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <aside className={`sticky top-0 hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-all dark:border-slate-800 dark:bg-slate-950 lg:block ${collapsed ? 'w-16' : 'w-64'}`}>
        {sidebar(false)}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl dark:bg-slate-950">{sidebar(true)}</aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
          <button className="rounded p-1.5 text-slate-600 lg:hidden dark:text-slate-300" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            className="flex w-full max-w-md items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900"
          >
            <BookMarked className="h-4 w-4" />
            <span className="flex-1 text-left">Search chapters, notes, references…</span>
            <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 text-[10px] font-medium sm:inline dark:border-slate-700 dark:bg-slate-800">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 sm:inline-flex dark:bg-amber-950/40 dark:text-amber-300" title="Consecutive days with study activity">
              🔥 {streak} day{streak === 1 ? '' : 's'}
            </span>
            <button
              onClick={() => actions.setTheme(nextTheme)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label={`Theme: ${state.settings.theme}. Switch to ${nextTheme}`}
              title={`Theme: ${state.settings.theme}`}
            >
              <ThemeIcon className="h-4 w-4" />
            </button>
          </div>
        </header>
        {warning && (
          <div className="flex items-center justify-between gap-3 bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-200" role="alert">
            {warning}
            <button className="text-xs underline" onClick={dismissWarning}>Dismiss</button>
          </div>
        )}
        <main id="main" className="flex-1">
          <Outlet />
        </main>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
