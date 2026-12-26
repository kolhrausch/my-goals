// The SQLite schema and queries. The connection is opened in connection.ts.

import type { Goal, Kind } from './goals.ts';

type Value = string | number | null;

/** The part of expo-sqlite's SQLiteDatabase that the app uses. */
export type Connection = {
  execSync(sql: string): void;
  runSync(sql: string, params: Value[]): unknown;
  getAllSync<Row>(sql: string, params: Value[]): Row[];
  getFirstSync<Row>(sql: string, params: Value[]): Row | null;
  withTransactionSync(task: () => void): void;
};

export type Database = {
  goals: () => Goal[];
  saveGoals: (goals: Goal[]) => void;
  deleteGoal: (id: string) => void;
  setting: (key: string) => string | null;
  saveSetting: (key: string, value: string) => void;
};

type GoalRow = {
  id: string; title: string; kind: Kind; year: number; period: number;
  target: number | null; current: number; done: number; created_at: number;
};

// Each entry upgrades the schema by one version. Only ever add to the end.
const MIGRATIONS = [`
  CREATE TABLE goals (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('month', 'quarter', 'year')),
    year INTEGER NOT NULL,
    period INTEGER NOT NULL,
    target INTEGER,
    current INTEGER NOT NULL,
    done INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
`];

export function openDatabase(db: Connection): Database {
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version', [])?.user_version ?? 0;
  for (let v = version; v < MIGRATIONS.length; v++) {
    db.withTransactionSync(() => db.execSync(`${MIGRATIONS[v]} PRAGMA user_version = ${v + 1};`));
  }
  return {
    goals: () => db.getAllSync<GoalRow>('SELECT * FROM goals ORDER BY created_at, rowid', []).map(r => ({
      id: r.id, title: r.title, kind: r.kind, year: r.year, index: r.period,
      target: r.target, current: r.current, done: r.done === 1, createdAt: r.created_at,
    })),
    saveGoals: goals => db.withTransactionSync(() => {
      for (const g of goals) {
        db.runSync(
          `INSERT INTO goals (id, title, kind, year, period, target, current, done, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (id) DO UPDATE SET title = excluded.title, kind = excluded.kind, year = excluded.year,
             period = excluded.period, target = excluded.target, current = excluded.current, done = excluded.done`,
          [g.id, g.title, g.kind, g.year, g.index, g.target, g.current, g.done ? 1 : 0, g.createdAt],
        );
      }
    }),
    deleteGoal: id => { db.runSync('DELETE FROM goals WHERE id = ?', [id]); },
    setting: key => db.getFirstSync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key])?.value ?? null,
    saveSetting: (key, value) => {
      db.runSync('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', [key, value]);
    },
  };
}
