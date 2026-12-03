import { useState } from 'react';
import { actions, useStore } from '../store';
import { dayKey, fmtDur, lastDays, startOfDay, streak, WEEKDAYS } from '../utils';

const RANGES = [
  { n: 7, label: '7 dias' },
  { n: 30, label: '30 dias' },
  { n: 0, label: 'Tudo' },
];

export default function StatsView() {
  const s = useStore();
  const [range, setRange] = useState(7);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#c792ea');

  const byDay = new Map<string, number>();
  for (const x of s.sessions) byDay.set(dayKey(x.endedAt), (byDay.get(dayKey(x.endedAt)) ?? 0) + x.seconds);
  const days = lastDays(7);
  const week = days.map((d) => byDay.get(dayKey(d)) ?? 0);
  const max = Math.max(1, ...week);
  const today = week[6];
  const weekTotal = week.reduce((a, b) => a + b, 0);
  const focusStreak = streak(new Set(byDay.keys()));

  const from = range ? startOfDay() - (range - 1) * 86400000 : 0;
  const byTag = new Map<string, number>();
  for (const x of s.sessions) {
    if (x.endedAt < from) continue;
    const k = s.tags.some((t) => t.id === x.tagId) ? x.tagId! : '';
    byTag.set(k, (byTag.get(k) ?? 0) + x.seconds);
  }
  const rows = [...byTag.entries()].sort((a, b) => b[1] - a[1]);
  const tagMax = Math.max(1, ...rows.map((r) => r[1]));
  const tagTotal = rows.reduce((a, r) => a + r[1], 0);

  const addTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    actions.addTag(name.trim(), color);
    setName('');
  };

  return (
    <div className="view">
      <h1>Estatísticas</h1>
      <div className="tiles">
        <div className="tile">
          <span className="muted">Hoje</span>
          <strong>{fmtDur(today)}</strong>
        </div>
        <div className="tile">
          <span className="muted">Últimos 7 dias</span>
          <strong>{fmtDur(weekTotal)}</strong>
        </div>
        <div className="tile">
          <span className="muted">Sequência</span>
          <strong>
            {focusStreak} {focusStreak === 1 ? 'dia' : 'dias'}
          </strong>
        </div>
        <div className="tile">
          <span className="muted">Sessões</span>
          <strong>{s.sessions.length}</strong>
        </div>
      </div>

      <div className="card">
        <div className="label">Foco por dia</div>
        <div className="bars">
          {days.map((d, i) => (
            <div key={i} className="bar-col">
              <small className="muted">{week[i] ? fmtDur(week[i]) : ''}</small>
              <div className="bar-track">
                <div className={`bar ${i === 6 ? 'today' : ''}`} style={{ height: `${(week[i] / max) * 100}%` }} />
              </div>
              <small className="muted">{WEEKDAYS[d.getDay()]}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="row between">
          <div className="label">Por tag</div>
          <div className="chips">
            {RANGES.map((r) => (
              <button key={r.n} className={`chip ${range === r.n ? 'on' : ''}`} onClick={() => setRange(r.n)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {rows.length === 0 && <p className="muted">Sem sessões nesse período.</p>}
        <ul className="list">
          {rows.map(([id, sec]) => {
            const tag = s.tags.find((t) => t.id === id);
            return (
              <li key={id || 'none'}>
                <div className="row between">
                  <span>{tag?.name ?? 'Sem tag'}</span>
                  <span>
                    <strong>{fmtDur(sec)}</strong>
                    <span className="muted"> · {Math.round((sec / tagTotal) * 100)}%</span>
                  </span>
                </div>
                <div className="progress thin">
                  <div style={{ width: `${(sec / tagMax) * 100}%`, background: tag?.color ?? '#555c6b' }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="card">
        <div className="label">Gerenciar tags</div>
        <ul className="list">
          {s.tags.map((t) => (
            <li key={t.id} className="row">
              <input
                type="color"
                className="color"
                aria-label={`Cor de ${t.name}`}
                value={t.color}
                onChange={(e) => actions.updateTag(t.id, { color: e.target.value })}
              />
              <input
                className="input grow"
                aria-label="Nome da tag"
                value={t.name}
                onChange={(e) => actions.updateTag(t.id, { name: e.target.value })}
              />
              <button className="icon-btn" aria-label={`Excluir ${t.name}`} onClick={() => actions.deleteTag(t.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
        <form className="row" onSubmit={addTag}>
          <input type="color" className="color" aria-label="Cor da nova tag" value={color} onChange={(e) => setColor(e.target.value)} />
          <input className="input grow" placeholder="Nova tag" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn">Adicionar</button>
        </form>
      </div>
    </div>
  );
}
