import { useSyncExternalStore } from 'react';
import type { Goal, State } from './types';
import { dayKey, remainingOf, uid } from './utils';

const KEY = 'foco:v1';

const initial: State = {
  tags: [
    { id: 'trabalho', name: 'Trabalho', color: '#ffb454' },
    { id: 'estudo', name: 'Estudo', color: '#6cb6ff' },
    { id: 'leitura', name: 'Leitura', color: '#7ee0a1' },
  ],
  sessions: [],
  tasks: [],
  habits: [],
  goals: [],
  timer: { status: 'idle', durationSec: 1500, endsAt: 0, remainingSec: 1500, tagId: 'trabalho', taskId: null },
};

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial, ...JSON.parse(raw) };
  } catch {
    /* armazenamento indisponível: segue em memória */
  }
  return initial;
}

let state = load();
const listeners = new Set<() => void>();

function setState(fn: (s: State) => State) {
  const next = fn(state);
  if (next === state) return;
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignora */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const getState = () => state;
export const useStore = () => useSyncExternalStore(subscribe, getState);

export const actions = {
  // Timer
  setDuration(min: number) {
    setState((s) =>
      s.timer.status !== 'idle' ? s : { ...s, timer: { ...s.timer, durationSec: min * 60, remainingSec: min * 60 } },
    );
  },
  setTimerTag(tagId: string | null) {
    setState((s) => ({ ...s, timer: { ...s.timer, tagId } }));
  },
  setTimerTask(taskId: string | null) {
    setState((s) => ({ ...s, timer: { ...s.timer, taskId } }));
  },
  start() {
    setState((s) => ({
      ...s,
      timer: { ...s.timer, status: 'running', endsAt: Date.now() + s.timer.remainingSec * 1000 },
    }));
  },
  pause() {
    setState((s) =>
      s.timer.status !== 'running'
        ? s
        : { ...s, timer: { ...s.timer, status: 'paused', remainingSec: remainingOf(s.timer, Date.now()) } },
    );
  },
  /** early=true: usuário encerrou antes do fim; conta só o tempo já focado. */
  finish(early: boolean) {
    setState((s) => {
      const t = s.timer;
      if (t.status === 'idle') return s;
      const now = Date.now();
      const rem = early ? remainingOf(t, now) : 0;
      const seconds = t.durationSec - rem;
      const endedAt = t.status === 'running' ? Math.min(now, t.endsAt) : now;
      const sessions =
        seconds >= 60
          ? [...s.sessions, { id: uid(), endedAt, seconds, tagId: t.tagId, taskId: t.taskId, completed: rem === 0 }]
          : s.sessions;
      return { ...s, sessions, timer: { ...t, status: 'idle', endsAt: 0, remainingSec: t.durationSec } };
    });
  },
  deleteSession(id: string) {
    setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) }));
  },

  // Tags
  addTag(name: string, color: string) {
    setState((s) => ({ ...s, tags: [...s.tags, { id: uid(), name, color }] }));
  },
  updateTag(id: string, patch: { name?: string; color?: string }) {
    setState((s) => ({ ...s, tags: s.tags.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
  },
  deleteTag(id: string) {
    setState((s) => ({
      ...s,
      tags: s.tags.filter((t) => t.id !== id),
      timer: s.timer.tagId === id ? { ...s.timer, tagId: null } : s.timer,
    }));
  },

  // Tarefas
  addTask(title: string) {
    setState((s) => ({ ...s, tasks: [...s.tasks, { id: uid(), title, done: false, createdAt: Date.now() }] }));
  },
  toggleTask(id: string) {
    setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));
  },
  deleteTask(id: string) {
    setState((s) => ({
      ...s,
      tasks: s.tasks.filter((t) => t.id !== id),
      timer: s.timer.taskId === id ? { ...s.timer, taskId: null } : s.timer,
    }));
  },

  // Hábitos
  addHabit(name: string) {
    setState((s) => ({ ...s, habits: [...s.habits, { id: uid(), name, days: [] }] }));
  },
  toggleHabit(id: string, day: string = dayKey()) {
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) =>
        h.id !== id ? h : { ...h, days: h.days.includes(day) ? h.days.filter((d) => d !== day) : [...h.days, day] },
      ),
    }));
  },
  deleteHabit(id: string) {
    setState((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) }));
  },

  // Metas
  addGoal(goal: Omit<Goal, 'id' | 'current'>) {
    setState((s) => ({ ...s, goals: [...s.goals, { ...goal, id: uid(), current: 0 }] }));
  },
  setGoalCurrent(id: string, current: number) {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) => (g.id === id ? { ...g, current: Math.max(0, current) } : g)),
    }));
  },
  deleteGoal(id: string) {
    setState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
  },
};

/* Tarefas que chegam de outro app (ex.: Radar do CRM) pelo link:
   .../#add=<base64url de ["tarefa 1","tarefa 2"]>. Fica depois do #, então não vai a servidor nenhum.
   Adiciona só o que ainda não está aberto e limpa o endereço. */
function importFromHash() {
  try {
    const m = location.hash.match(/[#&]add=([^&]+)/);
    if (!m) return;
    const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
    const titles: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (Array.isArray(titles)) {
      const open = new Set(state.tasks.filter((t) => !t.done).map((t) => t.title.trim().toLowerCase()));
      titles
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .slice(0, 30)
        .map((t) => t.trim().slice(0, 300))
        .filter((t) => !open.has(t.toLowerCase()))
        .forEach((t) => {
          open.add(t.toLowerCase());
          actions.addTask(t);
        });
    }
  } catch {
    /* link inválido: ignora */
  }
  history.replaceState(null, '', location.pathname + location.search);
}
importFromHash();
