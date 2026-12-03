import { useState } from "react";
import { actions, useStore } from "../store";
import Cup from "../Cup";
import { dayKey, fmtClock, fmtDur, remainingOf } from "../utils";

const PRESETS = [15, 25, 50, 90];

export default function TimerView({ now }: { now: number }) {
  const s = useStore();
  const t = s.timer;
  const [custom, setCustom] = useState("");
  const rem = remainingOf(t, now);
  const progress = t.durationSec ? 1 - rem / t.durationSec : 0;
  const idle = t.status === "idle";
  const minutes = t.durationSec / 60;

  const statusText =
    t.status === "running"
      ? "Focando"
      : t.status === "paused"
        ? "Pausado"
        : `${minutes} min de foco`;

  const today = dayKey();
  const todays = s.sessions
    .filter((x) => dayKey(x.endedAt) === today)
    .reverse();
  const todayTotal = todays.reduce((a, x) => a + x.seconds, 0);
  const openTasks = s.tasks.filter((x) => !x.done || x.id === t.taskId);

  const applyCustom = () => {
    const n = Math.round(Number(custom));
    if (n >= 1 && n <= 240) actions.setDuration(n);
    setCustom("");
  };

  return (
    <div className="view timer-view">
      <div className="stage">
        <div className="cup-wrap">
          <Cup
            level={1 - progress}
            running={t.status === "running"}
            label={`Restam ${fmtClock(rem)}`}
          />
          <div className="clock">{fmtClock(rem)}</div>
          <div className="muted">{statusText}</div>
        </div>

        <div className="controls">
          {idle && (
            <button className="btn primary big" onClick={actions.start}>
              Iniciar
            </button>
          )}
          {t.status === "running" && (
            <button className="btn big" onClick={actions.pause}>
              Pausar
            </button>
          )}
          {t.status === "paused" && (
            <button className="btn primary big" onClick={actions.start}>
              Retomar
            </button>
          )}
          {!idle && (
            <button
              className="btn ghost big"
              onClick={() => actions.finish(true)}
            >
              Encerrar
            </button>
          )}
        </div>

        {idle && (
          <div className="chips center">
            {PRESETS.map((m) => (
              <button
                key={m}
                className={`chip ${minutes === m ? "on" : ""}`}
                onClick={() => actions.setDuration(m)}
              >
                {m} min
              </button>
            ))}
            <input
              className="input small"
              type="number"
              min={1}
              max={240}
              placeholder="outro"
              aria-label="Duração personalizada em minutos"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onBlur={applyCustom}
              onKeyDown={(e) => e.key === "Enter" && applyCustom()}
            />
          </div>
        )}
      </div>

      <div className="side">
        <div className="card">
          <div className="label">Tag</div>
          <div className="chips">
            <button
              className={`chip ${t.tagId === null ? "on" : ""}`}
              onClick={() => actions.setTimerTag(null)}
            >
              Sem tag
            </button>
            {s.tags.map((x) => (
              <button
                key={x.id}
                className={`chip ${t.tagId === x.id ? "on" : ""}`}
                onClick={() => actions.setTimerTag(x.id)}
              >
                <i className="swatch" style={{ background: x.color }} />
                {x.name}
              </button>
            ))}
          </div>
          <div className="label" style={{ marginTop: 16 }}>
            Tarefa
          </div>
          <select
            className="input"
            value={t.taskId ?? ""}
            onChange={(e) => actions.setTimerTask(e.target.value || null)}
          >
            <option value="">Nenhuma</option>
            {openTasks.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </div>

        <div className="card">
          <div className="row between">
            <div className="label">Hoje</div>
            <div className="muted">{fmtDur(todayTotal)}</div>
          </div>
          {todays.length === 0 && (
            <p className="muted">
              Nenhuma sessão ainda. Sessões com menos de 1 minuto não são
              salvas.
            </p>
          )}
          <ul className="list">
            {todays.map((x) => {
              const tg = s.tags.find((y) => y.id === x.tagId);
              const task = s.tasks.find((y) => y.id === x.taskId);
              return (
                <li key={x.id} className="row between">
                  <span className="row">
                    <i
                      className="swatch"
                      style={{ background: tg?.color ?? "#555c6b" }}
                    />
                    <span>
                      {tg?.name ?? "Sem tag"}
                      {task && <span className="muted"> · {task.title}</span>}
                    </span>
                  </span>
                  <span className="row">
                    <span className="muted">
                      {new Date(x.endedAt).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <strong>{fmtDur(x.seconds)}</strong>
                    <button
                      className="icon-btn"
                      aria-label="Excluir sessão"
                      onClick={() => actions.deleteSession(x.id)}
                    >
                      ×
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
