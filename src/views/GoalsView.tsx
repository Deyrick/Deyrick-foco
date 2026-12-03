import { useState } from 'react';
import { actions, useStore } from '../store';
import type { Goal } from '../types';
import { fmtDur, startOfDay, startOfWeek } from '../utils';

const fmtNum = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export default function GoalsView() {
  const s = useStore();
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<Goal['kind']>('focus');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');
  const [period, setPeriod] = useState<Goal['period']>('week');
  const [tagId, setTagId] = useState('');

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(target.replace(',', '.'));
    if (!title.trim() || !(n > 0)) return;
    actions.addGoal({
      title: title.trim(),
      kind,
      target: n,
      unit: kind === 'focus' ? 'h' : unit.trim(),
      period,
      tagId: kind === 'focus' && tagId ? tagId : null,
    });
    setTitle('');
    setTarget('');
    setUnit('');
  };

  const valueOf = (g: Goal) => {
    if (g.kind === 'manual') return g.current;
    const from = g.period === 'day' ? startOfDay() : startOfWeek();
    const sec = s.sessions
      .filter((x) => x.endedAt >= from && (!g.tagId || x.tagId === g.tagId))
      .reduce((a, x) => a + x.seconds, 0);
    return sec / 3600;
  };

  return (
    <div className="view">
      <h1>Metas</h1>
      <form className="card form" onSubmit={add}>
        <input className="input" placeholder="Nome da meta" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="row wrap">
          <select className="input" value={kind} onChange={(e) => setKind(e.target.value as Goal['kind'])} aria-label="Tipo">
            <option value="focus">Horas de foco (automática)</option>
            <option value="manual">Métrica manual</option>
          </select>
          <input
            className="input small"
            inputMode="decimal"
            placeholder={kind === 'focus' ? 'horas' : 'alvo'}
            aria-label="Alvo"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
          {kind === 'focus' ? (
            <>
              <select className="input" value={period} onChange={(e) => setPeriod(e.target.value as Goal['period'])} aria-label="Período">
                <option value="day">por dia</option>
                <option value="week">por semana</option>
              </select>
              <select className="input" value={tagId} onChange={(e) => setTagId(e.target.value)} aria-label="Tag">
                <option value="">Todas as tags</option>
                {s.tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <input className="input small" placeholder="unidade" value={unit} onChange={(e) => setUnit(e.target.value)} />
          )}
          <button className="btn primary">Criar</button>
        </div>
      </form>

      {s.goals.length === 0 && (
        <p className="muted">Metas de foco avançam sozinhas com as sessões do timer. Métricas manuais você atualiza na mão (páginas lidas, km, etc.).</p>
      )}

      {s.goals.map((g) => {
        const v = valueOf(g);
        const pct = Math.min(100, (v / g.target) * 100);
        const tag = s.tags.find((t) => t.id === g.tagId);
        return (
          <div key={g.id} className="card">
            <div className="row between">
              <strong>{g.title}</strong>
              <button className="icon-btn" aria-label="Excluir meta" onClick={() => actions.deleteGoal(g.id)}>
                ×
              </button>
            </div>
            <div className="muted">
              {g.kind === 'focus'
                ? `${tag ? tag.name : 'Todas as tags'} · ${g.period === 'day' ? 'hoje' : 'esta semana'}`
                : 'Métrica manual'}
            </div>
            <div className="progress" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
              <div style={{ width: `${pct}%`, background: tag?.color }} className={pct >= 100 ? 'done' : ''} />
            </div>
            <div className="row between">
              <span>
                <strong>{g.kind === 'focus' ? fmtDur(v * 3600) : fmtNum(v)}</strong>
                <span className="muted">
                  {' '}
                  / {fmtNum(g.target)} {g.unit}
                </span>
              </span>
              {g.kind === 'manual' ? (
                <span className="row">
                  <button className="btn small" onClick={() => actions.setGoalCurrent(g.id, g.current - 1)}>
                    −1
                  </button>
                  <button className="btn small" onClick={() => actions.setGoalCurrent(g.id, g.current + 1)}>
                    +1
                  </button>
                  <input
                    className="input small"
                    type="number"
                    min={0}
                    aria-label="Valor atual"
                    value={g.current}
                    onChange={(e) => actions.setGoalCurrent(g.id, Number(e.target.value) || 0)}
                  />
                </span>
              ) : (
                <span className="muted">{pct >= 100 ? 'Meta batida' : `${Math.round(pct)}%`}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
