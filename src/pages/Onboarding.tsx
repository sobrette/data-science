import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Sprout } from 'lucide-react';
import { useApp } from '../state/AppState';
import { Button, Card } from '../components/ui';

export default function Onboarding() {
  const { state, update } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(state.profile.displayName);

  const choose = (path: 'beginner' | 'assessed') => {
    update((s) => ({
      ...s,
      profile: { ...s.profile, onboarded: true, displayName: name.trim() },
      placement: { ...s.placement, path },
    }));
    navigate(path === 'beginner' ? '/chapter/p0-what-is-python' : '/assessment');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Where are you starting from?</h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
        This academy assumes you are an experienced Software Engineer. That experience helps — but it is not Python knowledge.
        Your answer only decides where you start; every chapter stays accessible either way.
      </p>
      <label className="mt-6 block max-w-sm text-sm font-medium">
        What should we call you? <span className="font-normal text-slate-500">(optional, stored only in this browser)</span>
        <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="e.g. Alex" />
      </label>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col p-6">
          <Sprout className="h-8 w-8 text-emerald-500" />
          <h2 className="mt-3 text-lg font-semibold">I have never used Python</h2>
          <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
            Start at <b>Phase 0: Getting Started with Python</b>. No placement test. You will install Python, run your first script, and build up
            from there — we will connect each Python idea to what you already know from C#, JavaScript or TypeScript.
          </p>
          <Button className="mt-5" onClick={() => choose('beginner')}>Start at Phase 0 <ArrowRight className="h-4 w-4" /></Button>
        </Card>
        <Card className="flex flex-col p-6">
          <ClipboardCheck className="h-8 w-8 text-brand-500" />
          <h2 className="mt-3 text-lg font-semibold">Assess my existing knowledge</h2>
          <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
            Take short, separate diagnostics for Python, SQL, maths, probability, statistics, data analysis, ML and general programming. Each has an
            “I don’t know” option. Chapters you clearly master become <i>provisionally mastered</i> — never locked, always revisitable.
          </p>
          <Button variant="secondary" className="mt-5" onClick={() => choose('assessed')}>Choose assessments <ArrowRight className="h-4 w-4" /></Button>
        </Card>
      </div>
    </div>
  );
}
