// Goal rules and totals. No UI and no storage here.

export type Kind = 'month' | 'quarter' | 'year';

export type Goal = {
  id: string;
  title: string;
  kind: Kind;
  year: number;
  /** Position inside the year: 0-11 for months, 0-3 for quarters, 0 for the year. */
  index: number;
  /** Optional amount to reach, such as 12 books. */
  target: number | null;
  current: number;
  done: boolean;
  createdAt: number;
};

export type GoalInput = Pick<Goal, 'title' | 'kind' | 'year' | 'index' | 'target'>;
export type Tally = { total: number; done: number; pct: number };

export const KINDS: Kind[] = ['month', 'quarter', 'year'];
export const PERIODS: Record<Kind, number> = { month: 12, quarter: 4, year: 1 };

/** In December people are already planning the next year. */
export function startYear(today: Date): number {
  return today.getFullYear() + (today.getMonth() === 11 ? 1 : 0);
}

/** The period that contains today, or the first one when another year is shown. */
export function currentIndex(kind: Kind, year: number, today: Date): number {
  if (kind === 'year' || year !== today.getFullYear()) return 0;
  return kind === 'month' ? today.getMonth() : Math.floor(today.getMonth() / 3);
}

/** A positive whole number from the amount field, or null. */
export function parseTarget(text: string): number | null {
  const n = Number(text);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** One goal, or one for each remaining period of the year when repeating. */
export function createGoals(input: GoalInput, repeat: boolean, newId: () => string, now: number): Goal[] {
  const last = repeat ? PERIODS[input.kind] - 1 : input.index;
  return Array.from({ length: last - input.index + 1 }, (_, i) => ({
    ...input,
    id: newId(),
    title: input.title.trim(),
    index: input.index + i,
    current: 0,
    done: false,
    createdAt: now,
  }));
}

export function setDone(goal: Goal, done: boolean): Goal {
  if (!goal.target) return { ...goal, done };
  return { ...goal, done, current: done ? goal.target : Math.min(goal.current, goal.target - 1) };
}

export function setCurrent(goal: Goal, value: number): Goal {
  const target = goal.target ?? 0;
  const current = Math.max(0, Math.min(target, value));
  return { ...goal, current, done: current >= target };
}

export function editGoal(goal: Goal, input: GoalInput): Goal {
  const next = { ...goal, ...input, title: input.title.trim() };
  if (next.target === goal.target) return next;
  if (!next.target) return { ...next, current: 0 };
  // A plain goal that was already done stays done when it gains an amount.
  if (!goal.target && goal.done) return { ...next, current: next.target };
  return setCurrent(next, goal.current);
}

export function tally(goals: Goal[]): Tally {
  const total = goals.length;
  const done = goals.filter(g => g.done).length;
  // Rounds down, so 100% only shows when everything is done.
  return { total, done, pct: total ? Math.floor((done / total) * 100) : 0 };
}

export function inPeriod(goals: Goal[], kind: Kind, year: number, index: number): Goal[] {
  return goals.filter(g => g.kind === kind && g.year === year && g.index === index);
}

export function summarize(goals: Goal[], year: number) {
  const ofYear = goals.filter(g => g.year === year);
  const byKind = (kind: Kind) => ({
    ...tally(ofYear.filter(g => g.kind === kind)),
    periods: Array.from({ length: PERIODS[kind] }, (_, i) => tally(inPeriod(ofYear, kind, year, i))),
  });
  return {
    ...tally(ofYear),
    kinds: { month: byKind('month'), quarter: byKind('quarter'), year: byKind('year') },
  };
}
