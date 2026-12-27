import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, dayKey, dayTally, doneKey, EVERY_DAY, lastSevenDays, streak, tasksOn, type Task } from '../src/tasks.ts';

const make = (over: Partial<Task> = {}): Task => ({ id: 'a', title: 'x', days: EVERY_DAY, time: null, start: '2026-12-20', createdAt: 1, ...over });
const did = (...keys: [string, string][]) => new Set(keys.map(([id, day]) => doneKey(id, day)));

test('days use the local calendar and cross months, years and clock changes', () => {
  assert.equal(dayKey(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  for (let day = '2027-01-01', i = 0; i < 365; i++) {
    const next = addDays(day, 1);
    assert.ok(next > day);
    day = next;
  }
  assert.deepEqual(lastSevenDays('2027-01-02').slice(0, 2), ['2026-12-27', '2026-12-28']);
});

test('a task shows only on its weekdays and from its first day', () => {
  const weekdays = make({ days: [1, 3], start: '2026-12-23' }); // Wednesday
  assert.equal(tasksOn([weekdays], '2026-12-21').length, 0);
  assert.equal(tasksOn([weekdays], '2026-12-23').length, 1);
  assert.equal(tasksOn([weekdays], '2026-12-24').length, 0);
  assert.equal(tasksOn([weekdays], '2026-12-28').length, 1);
});

test('timed tasks come first, in order', () => {
  const list = [make({ id: 'none' }), make({ id: 'late', time: '19:00' }), make({ id: 'early', time: '06:30' })];
  assert.deepEqual(tasksOn(list, '2026-12-27').map(t => t.id), ['early', 'late', 'none']);
});

test('the day total counts only that day', () => {
  const list = [make(), make({ id: 'b' })];
  const done = did(['a', '2026-12-27'], ['b', '2026-12-26']);
  assert.deepEqual(dayTally(list, done, '2026-12-27'), { total: 2, done: 1, pct: 50 });
});

test('the streak survives an unfinished today, skips rest days and stops at a miss', () => {
  const daily = make();
  const three = did(['a', '2026-12-24'], ['a', '2026-12-25'], ['a', '2026-12-26']);
  assert.equal(streak([daily], three, '2026-12-27'), 3);
  assert.equal(streak([daily], new Set([...three, doneKey('a', '2026-12-27')]), '2026-12-27'), 4);
  assert.equal(streak([daily], did(['a', '2026-12-25']), '2026-12-27'), 0);
  const mondays = make({ days: [1], start: '2026-12-14' });
  assert.equal(streak([mondays], did(['a', '2026-12-14'], ['a', '2026-12-21']), '2026-12-27'), 2);
  assert.equal(streak([], new Set(), '2026-12-27'), 0);
});
