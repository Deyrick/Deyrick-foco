import { useState } from 'react';
import { actions, useStore } from '../store';
import { dayKey, lastDays, streak, WEEKDAYS } from '../utils';

export default function HabitsView() {
  const s = useStore();
  const [name, setName] = useState('');
  const days = lastDays(7);
  const today = dayKey();

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    actions.addHabit(name.trim());
    setName('');
  };

  return (
    <div className="view">
      <h1>Hábitos</h1>
      <form className="row" onSubmit={add}>
        <input className="input grow" placeholder="Novo hábito diário" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn primary">Adicionar</button>
      </form>
      {s.habits.length === 0 && <p className="muted">Crie um hábito e marque os dias em que você cumpriu.</p>}
      {s.habits.map((h) => {
        const set = new Set(h.days);
        const n = streak(set);
        return (
          <div key={h.id} className="card">
            <div className="row between">
              <strong>{h.name}</strong>
              <span className="row">
                <span className="muted">{n > 0 ? `${n} ${n === 1 ? 'dia seguido' : 'dias seguidos'}` : 'sem sequência'}</span>
                <button className="icon-btn" aria-label="Excluir hábito" onClick={() => actions.deleteHabit(h.id)}>
                  ×
                </button>
              </span>
            </div>
            <div className="dots">
              {days.map((d) => {
                const k = dayKey(d);
                return (
                  <button
                    key={k}
                    className={`dot ${set.has(k) ? 'on' : ''} ${k === today ? 'today' : ''}`}
                    aria-pressed={set.has(k)}
                    aria-label={d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                    onClick={() => actions.toggleHabit(h.id, k)}
                  >
                    <small>{WEEKDAYS[d.getDay()]}</small>
                    <span>{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
