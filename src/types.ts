export type Tag = { id: string; name: string; color: string };

export type Session = {
  id: string;
  endedAt: number;
  seconds: number;
  tagId: string | null;
  taskId: string | null;
  completed: boolean;
};

export type Task = { id: string; title: string; done: boolean; createdAt: number };

export type Habit = { id: string; name: string; days: string[] };

export type Goal = {
  id: string;
  title: string;
  kind: 'focus' | 'manual';
  target: number;
  unit: string;
  current: number;
  tagId: string | null;
  period: 'day' | 'week';
};

export type Timer = {
  status: 'idle' | 'running' | 'paused';
  durationSec: number;
  endsAt: number;
  remainingSec: number;
  tagId: string | null;
  taskId: string | null;
};

export type State = {
  tags: Tag[];
  sessions: Session[];
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  timer: Timer;
};
