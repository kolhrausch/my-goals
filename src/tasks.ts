// Daily tasks: which days they fall on, what was done, and the streak.

import type { Tally } from './goals.ts';

export type Task = {
  id: string;
  title: string;
  /** Weekdays the task repeats on, 0 (Sunday) to 6. */
  days: number[];
  /** Time of day as HH:MM, or null. It only orders the list. */
  time: string | null;
  /** First day the task counts, as YYYY-MM-DD. */
  start: string;
  createdAt: number;
};

/** Completed tasks, as "task id|YYYY-MM-DD". */
export type DoneSet = ReadonlySet<string>;

export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const LONGEST_STREAK_SCAN = 3660;

export const doneKey = (taskId: string, day: string) => `${taskId}|${day}`;

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Noon keeps the day right when clocks change.
export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(day: string, by: number): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + by);
  return dayKey(date);
}

/** The tasks for one day: timed ones first, in order, then the rest. */
export function tasksOn(tasks: Task[], day: string): Task[] {
  const weekday = parseDay(day).getDay();
  return tasks
    .filter(t => t.start <= day && t.days.includes(weekday))
    .sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99') || a.createdAt - b.createdAt);
}

export function dayTally(tasks: Task[], done: DoneSet, day: string): Tally {
  const due = tasksOn(tasks, day);
  const count = due.filter(t => done.has(doneKey(t.id, day))).length;
  return { total: due.length, done: count, pct: due.length ? Math.floor((count / due.length) * 100) : 0 };
}

/** The seven days that end today. */
export const lastSevenDays = (today: string) => Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

/**
 * Days in a row with every task done. Days without tasks are skipped, and today
 * does not break the streak while it is still unfinished.
 */
export function streak(tasks: Task[], done: DoneSet, today: string): number {
  const first = tasks.reduce((min, t) => (t.start < min ? t.start : min), today);
  let count = 0;
  for (let day = today, i = 0; day >= first && i < LONGEST_STREAK_SCAN; day = addDays(day, -1), i++) {
    const { total, done: finished } = dayTally(tasks, done, day);
    if (total === 0) continue;
    if (finished === total) count++;
    else if (day !== today) break;
  }
  return count;
}
