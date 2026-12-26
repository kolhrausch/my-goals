// The home screen web app keeps goals in the browser's storage. expo-sqlite needs response headers
// on the web that GitHub Pages cannot send. The native app uses SQLite, in connection.ts.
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

// Asks the browser not to clear the goals when storage runs low.
navigator.storage?.persist?.().catch(() => {});

if (process.env.NODE_ENV === 'production') {
  navigator.serviceWorker?.register(`${process.env.EXPO_BASE_URL ?? ''}/sw.js`).catch(() => {});
}
