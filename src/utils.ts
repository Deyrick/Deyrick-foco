import type { Timer } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function dayKey(ts: number | Date = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function lastDays(n: number): Date[] {
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  const out: Date[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(base);
    x.setDate(base.getDate() - i);
    out.push(x);
  }
  return out;
}

export function startOfDay(ts = Date.now()) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Segunda-feira, 00:00 da semana atual. */
export function startOfWeek() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export function fmtClock(sec: number) {
  return `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;
}

export function fmtDur(sec: number) {
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}min` : `${h}h`;
}

export function remainingOf(t: Timer, now: number) {
  if (t.status !== 'running') return t.remainingSec;
  return Math.min(t.durationSec, Math.max(0, Math.ceil((t.endsAt - now) / 1000)));
}

/** Dias consecutivos até hoje (ou até ontem, se hoje ainda não conta). */
export function streak(days: Set<string>) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function beep() {
  try {
    const Ctor = window.AudioContext || (window as any).webkitAudioContext;
    const ctx: AudioContext = new Ctor();
    [0, 0.28, 0.56].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      o.connect(g);
      g.connect(ctx.destination);
      const at = ctx.currentTime + t;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
      o.start(at);
      o.stop(at + 0.24);
    });
  } catch {
    /* sem áudio disponível */
  }
}
