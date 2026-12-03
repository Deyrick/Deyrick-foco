import { useState } from 'react';
import { actions, useStore } from '../store';
import { fmtDur } from '../utils';

export default function TasksView({ onFocus }: { onFocus: () => void }) {
  const s = useStore();
  const [title, setTitle] = useState('');
  const open = s.tasks.filter((t) => !t.done);
  const done = s.tasks.filter((t) => t.done);
  const focusOf = (id: string) => s.sessions.filter((x) => x.taskId === id).reduce((a, x) => a + x.seconds, 0);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    actions.addTask(title.trim());
    setTitle('');
  };

  const row = (t: (typeof s.tasks)[number]) => {
    const sec = focusOf(t.id);
    return (
      <li key={t.id} className="row between">
        <label className="row check">
          <input type="checkbox" checked={t.done} onChange={() => actions.toggleTask(t.id)} />
          <span className={t.done ? 'struck' : ''}>{t.title}</span>
        </label>
        <span className="row">
          {sec > 0 && <span className="muted">{fmtDur(sec)}</span>}
          {!t.done && (
            <button
              className="btn small"
              onClick={() => {
                actions.setTimerTask(t.id);
                onFocus();
              }}
            >
              Focar
            </button>
          )}
          <button className="icon-btn" aria-label="Excluir tarefa" onClick={() => actions.deleteTask(t.id)}>
            ×
          </button>
        </span>
      </li>
    );
  };

  return (
    <div className="view">
      <h1>Tarefas</h1>
      <form className="row" onSubmit={add}>
        <input className="input grow" placeholder="Nova tarefa" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn primary">Adicionar</button>
      </form>
      <div className="card">
        {open.length === 0 && <p className="muted">Nada pendente.</p>}
        <ul className="list">{open.map(row)}</ul>
      </div>
      {done.length > 0 && (
        <div className="card">
          <div className="label">Concluídas ({done.length})</div>
          <ul className="list">{done.map(row)}</ul>
        </div>
      )}
    </div>
  );
}
