import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { openDatabase, type Connection } from '../src/database.ts';
import type { Goal } from '../src/goals.ts';

// Runs the app's real SQL on Node's SQLite, behind the same methods as expo-sqlite.
function connect(db: DatabaseSync): Connection {
  return {
    execSync: sql => db.exec(sql),
    runSync: (sql, params) => db.prepare(sql).run(...params),
    getAllSync: <Row>(sql: string, params: (string | number | null)[]) => db.prepare(sql).all(...params) as Row[],
    getFirstSync: <Row>(sql: string, params: (string | number | null)[]) => (db.prepare(sql).get(...params) ?? null) as Row | null,
    withTransactionSync: task => {
      db.exec('BEGIN');
      try { task(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}

const goal: Goal = { id: 'a', title: "Read 'Dom Casmurro'", kind: 'month', year: 2027, index: 3, target: 2, current: 1, done: false, createdAt: 5 };

test('goals come back exactly as saved, also after reopening', () => {
  const db = new DatabaseSync(':memory:');
  openDatabase(connect(db)).saveGoals([goal, { ...goal, id: 'b', target: null, current: 0, done: true, createdAt: 4 }]);
  const reopened = openDatabase(connect(db));
  assert.deepEqual(reopened.goals().map(g => g.id), ['b', 'a']);
  assert.deepEqual(reopened.goals()[1], goal);
  assert.equal(reopened.goals()[0].done, true);
});

test('saving again updates, and deleting removes', () => {
  const store = openDatabase(connect(new DatabaseSync(':memory:')));
  store.saveGoals([goal]);
  store.saveGoals([{ ...goal, current: 2, done: true, kind: 'quarter', index: 1 }]);
  assert.deepEqual(store.goals(), [{ ...goal, current: 2, done: true, kind: 'quarter', index: 1 }]);
  store.deleteGoal('a');
  assert.deepEqual(store.goals(), []);
});

test('a failed save changes nothing', () => {
  const store = openDatabase(connect(new DatabaseSync(':memory:')));
  assert.throws(() => store.saveGoals([goal, { ...goal, id: 'bad', kind: 'week' as Goal['kind'] }]));
  assert.deepEqual(store.goals(), []);
});

test('settings are kept', () => {
  const store = openDatabase(connect(new DatabaseSync(':memory:')));
  assert.equal(store.setting('language'), null);
  store.saveSetting('language', 'en');
  store.saveSetting('language', 'pt');
  assert.equal(store.setting('language'), 'pt');
});
