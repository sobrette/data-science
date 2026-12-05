import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, RotateCcw } from 'lucide-react';
import { useApp } from '../state/AppState';
import { FLASHCARDS, type Flashcard } from '../content/flashcards';
import { isDue, toDateKey } from '../services/spacedRepetition';
import { Badge, Button, Card, EmptyState, PageHeader, Stat } from '../components/ui';
import { Markdown } from '../components/markdown/Markdown';
import { chapterById } from '../curriculum/chapters';
import { chapterStatus } from '../services/progress';
import type { Grade } from '../services/spacedRepetition';

export default function Flashcards() {
  const { state, actions } = useApp();
  const decks = useMemo(() => [...new Set(FLASHCARDS.map((c) => c.deck))], []);
  const [deck, setDeck] = useState<string>('all');
  const [onlyStudied, setOnlyStudied] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  const pool = FLASHCARDS.filter((c) => (deck === 'all' || c.deck === deck) && (!onlyStudied || !c.chapterId || chapterStatus(state, c.chapterId) !== 'not-started'));
  const due = pool.filter((c) => isDue(state.flashcards[c.id]));
  // New cards (never reviewed) come after previously-reviewed due cards.
  const queue = [...due.filter((c) => state.flashcards[c.id]), ...due.filter((c) => !state.flashcards[c.id])];
  const card: Flashcard | undefined = queue[0];
  const reviewedToday = state.activity[toDateKey(new Date())]?.cards ?? 0;
  const learned = FLASHCARDS.filter((c) => (state.flashcards[c.id]?.repetitions ?? 0) >= 2).length;

  const grade = (g: Grade) => {
    if (!card) return;
    actions.reviewCard(card.id, g);
    setFlipped(false);
    setSessionCount((n) => n + 1);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <PageHeader title="Spaced-repetition flashcards" description="Cards you find hard come back sooner; easy ones are spaced further apart (SM-2 algorithm). Five minutes a day beats an hour once a week." />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Due now" value={queue.length} />
        <Stat label="Reviewed today" value={reviewedToday} />
        <Stat label="Learned (2+ successful reviews)" value={`${learned}/${FLASHCARDS.length}`} />
        <Stat label="This session" value={sessionCount} />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select value={deck} onChange={(e) => setDeck(e.target.value)} aria-label="Deck" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="all">All decks ({FLASHCARDS.length})</option>
          {decks.map((d) => <option key={d} value={d}>{d} ({FLASHCARDS.filter((c) => c.deck === d).length})</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-600" checked={onlyStudied} onChange={(e) => setOnlyStudied(e.target.checked)} /> Only chapters I have started</label>
      </div>
      {!card ? (
        <Card><EmptyState icon={<Layers className="h-10 w-10" />} title="Nothing due in this selection">Come back tomorrow, or choose another deck.</EmptyState></Card>
      ) : (
        <Card className="p-6">
          <div className="mb-3 flex items-center justify-between">
            <Badge tone="brand">{card.deck}</Badge>
            {card.chapterId && <Link to={`/chapter/${card.chapterId}`} className="text-xs text-slate-500 hover:text-brand-600">{chapterById(card.chapterId)?.title}</Link>}
          </div>
          <div className="min-h-[90px] text-lg font-medium"><Markdown source={card.front} /></div>
          {flipped ? (
            <>
              <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700"><Markdown source={card.back} /></div>
              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Button variant="danger" onClick={() => grade('again')}>Again <span className="text-[10px] opacity-75">(tomorrow)</span></Button>
                <Button variant="secondary" onClick={() => grade('hard')}>Hard</Button>
                <Button variant="secondary" onClick={() => grade('good')}>Good</Button>
                <Button onClick={() => grade('easy')}>Easy</Button>
              </div>
            </>
          ) : (
            <Button className="mt-6" onClick={() => setFlipped(true)}><RotateCcw className="h-4 w-4" /> Show answer</Button>
          )}
          {state.flashcards[card.id] && <p className="mt-3 text-[11px] text-slate-400">Interval {state.flashcards[card.id].interval} day(s) · ease {state.flashcards[card.id].ease} · lapses {state.flashcards[card.id].lapses}</p>}
        </Card>
      )}
    </div>
  );
}
