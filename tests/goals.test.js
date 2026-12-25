import test from 'node:test';
import assert from 'node:assert/strict';
import { startYear, currentIndex, parseTarget, newGoal, setDone, setCurrent, editGoal, summarize } from '../goals.js';

const make = (over = {}) => ({ ...newGoal({ title: 'x', kind: 'month', year: 2027, index: 0, target: null }, 1), ...over });

test('em dezembro abre no ano seguinte', () => {
  assert.equal(startYear(new Date(2026, 11, 25)), 2027);
  assert.equal(startYear(new Date(2027, 0, 1)), 2027);
});

test('período atual só vale no ano atual', () => {
  const may = new Date(2027, 4, 10);
  assert.equal(currentIndex('month', 2027, may), 4);
  assert.equal(currentIndex('quarter', 2027, may), 1);
  assert.equal(currentIndex('month', 2028, may), 0);
});

test('quantidade aceita só inteiro positivo', () => {
  assert.equal(parseTarget('12'), 12);
  for (const bad of ['', '0', '-3', '1.5', 'abc']) assert.equal(parseTarget(bad), null);
});

test('chegar na quantidade conclui a meta e voltar reabre', () => {
  const g = make({ target: 2, current: 1 });
  const full = setCurrent(g, 2);
  assert.equal(full.done, true);
  assert.equal(setCurrent(full, 1).done, false);
  assert.equal(setCurrent(full, 9).current, 2);
  assert.equal(setDone(g, true).current, 2);
  assert.equal(setDone(full, false).current, 1);
});

test('editar mantém ou recalcula a conclusão', () => {
  const done = make({ target: 2, current: 2, done: true });
  assert.equal(editGoal(done, { title: 'y', index: 3, target: 5 }).done, false);
  assert.equal(editGoal(done, { title: 'y', index: 3, target: 2 }).done, true);
  assert.equal(editGoal(make({ done: true }), { title: 'y', index: 0, target: 4 }).current, 4);
});

test('resumo conta por tipo, período e ano', () => {
  const s = summarize([
    make({ done: true }), make(), make({ index: 2 }),
    make({ kind: 'quarter', index: 1, done: true }),
    make({ kind: 'year' }), make({ year: 2026, done: true }),
  ], 2027);
  assert.deepEqual([s.total, s.done, s.pct], [5, 2, 40]);
  assert.deepEqual(s.kinds.month.periods[0], { total: 2, done: 1, pct: 50 });
  assert.equal(s.kinds.quarter.periods[1].pct, 100);
  assert.equal(summarize([], 2027).pct, 0);
});
