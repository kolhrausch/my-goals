import assert from 'node:assert/strict';
import test from 'node:test';
import { createGoals, currentIndex, editGoal, parseTarget, setCurrent, setDone, startYear, summarize, type Goal } from '../src/goals.ts';
import { periodShort, STRINGS } from '../src/i18n.ts';

const make = (over: Partial<Goal> = {}): Goal => ({
  id: 'x', title: 'x', kind: 'month', year: 2027, index: 0, target: null, current: 0, done: false, createdAt: 1, ...over,
});

test('December opens on the next year', () => {
  assert.equal(startYear(new Date(2026, 11, 26)), 2027);
  assert.equal(startYear(new Date(2027, 0, 1)), 2027);
});

test('the current period only applies to the current year', () => {
  const may = new Date(2027, 4, 10);
  assert.equal(currentIndex('month', 2027, may), 4);
  assert.equal(currentIndex('quarter', 2027, may), 1);
  assert.equal(currentIndex('month', 2028, may), 0);
});

test('the amount must be a positive whole number', () => {
  assert.equal(parseTarget('12'), 12);
  for (const bad of ['', '0', '-3', '1.5', 'abc']) assert.equal(parseTarget(bad), null);
});

test('repeating creates one goal for each remaining period', () => {
  let n = 0;
  const id = () => String(n++);
  const input = { title: ' Run ', kind: 'quarter' as const, year: 2027, index: 1, target: null };
  assert.deepEqual(createGoals(input, true, id, 1).map(g => [g.id, g.index, g.title]), [['0', 1, 'Run'], ['1', 2, 'Run'], ['2', 3, 'Run']]);
  assert.equal(createGoals(input, false, id, 1).length, 1);
});

test('reaching the amount completes the goal and going back reopens it', () => {
  const full = setCurrent(make({ target: 2, current: 1 }), 2);
  assert.equal(full.done, true);
  assert.equal(setCurrent(full, 1).done, false);
  assert.equal(setCurrent(full, 9).current, 2);
  assert.equal(setDone(make({ target: 2 }), true).current, 2);
  assert.equal(setDone(full, false).current, 1);
});

test('editing keeps or recalculates completion', () => {
  const done = make({ target: 2, current: 2, done: true });
  assert.equal(editGoal(done, { ...done, target: 5 }).done, false);
  assert.equal(editGoal(done, { ...done, index: 3 }).done, true);
  const plain = make({ done: true });
  assert.equal(editGoal(plain, { ...plain, target: 4 }).current, 4);
});

test('totals are split by kind, period and year', () => {
  const s = summarize([
    make({ done: true }), make(), make({ index: 2 }), make({ kind: 'quarter', index: 1, done: true }),
    make({ kind: 'year' }), make({ year: 2026, done: true }),
  ], 2027);
  assert.deepEqual([s.total, s.done, s.pct], [5, 2, 40]);
  assert.deepEqual(s.kinds.month.periods[0], { total: 2, done: 1, pct: 50 });
  assert.equal(s.kinds.quarter.periods[1].pct, 100);
  assert.equal(summarize([], 2027).pct, 0);
});

test('both languages have twelve distinct short months', () => {
  for (const t of Object.values(STRINGS)) {
    assert.equal(new Set(t.months.map((_, i) => periodShort(t, 'month', i))).size, 12);
  }
});
