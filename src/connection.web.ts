// Browser preview used in development only. The iPhone app uses connection.ts.
import type { Database } from './database.ts';
import type { Goal } from './goals.ts';

const read = (): Goal[] => JSON.parse(localStorage.getItem('goals') ?? '[]');
const write = (goals: Goal[]) => localStorage.setItem('goals', JSON.stringify(goals));

export const database: Database = {
  goals: read,
  saveGoals: goals => write([...new Map([...read(), ...goals].map(g => [g.id, g])).values()]),
  deleteGoal: id => write(read().filter(g => g.id !== id)),
  setting: key => localStorage.getItem(key),
  saveSetting: (key, value) => localStorage.setItem(key, value),
};
