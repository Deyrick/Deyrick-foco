import { useEffect, useState } from 'react';
import { actions, getState, useStore } from './store';
import { beep, fmtClock, remainingOf } from './utils';
import TimerView from './views/TimerView';
import TasksView from './views/TasksView';
import HabitsView from './views/HabitsView';
import GoalsView from './views/GoalsView';
import StatsView from './views/StatsView';

type Tab = 'timer' | 'tasks' | 'habits' | 'goals' | 'stats';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'timer', label: 'Timer', icon: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z' },
  { id: 'tasks', label: 'Tarefas', icon: 'M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9' },
  { id: 'habits', label: 'Hábitos', icon: 'M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4' },
  { id: 'goals', label: 'Metas', icon: 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8M17 4h3v3' },
  { id: 'stats', label: 'Estatísticas', icon: 'M5 20V10M12 20V4M19 20v-7' },
];

export default function App() {
  const s = useStore();
  const [tab, setTab] = useState<Tab>('timer');
  const [now, setNow] = useState(Date.now());
  const status = s.timer.status;

  useEffect(() => {
    setNow(Date.now());
    if (status !== 'running') return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      const t = getState().timer;
      if (t.status === 'running' && n >= t.endsAt) {
        actions.finish(false);
        beep();
      }
    }, 250);
    return () => clearInterval(id);
  }, [status]);

  const rem = remainingOf(s.timer, now);
  useEffect(() => {
    document.title = status === 'idle' ? 'Foco' : `${fmtClock(rem)} · Foco`;
  }, [status, rem]);

  return (
    <div className="app">
      <nav className="nav">
        <div className="brand">Foco</div>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={t.icon} />
            </svg>
            <span>{t.id === 'timer' && status !== 'idle' && tab !== 'timer' ? fmtClock(rem) : t.label}</span>
          </button>
        ))}
      </nav>
      <main className="main">
        {tab === 'timer' && <TimerView now={now} />}
        {tab === 'tasks' && <TasksView onFocus={() => setTab('timer')} />}
        {tab === 'habits' && <HabitsView />}
        {tab === 'goals' && <GoalsView />}
        {tab === 'stats' && <StatsView />}
      </main>
    </div>
  );
}
