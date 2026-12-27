// Everything is kept in the browser's storage on this phone.
// The keys and shapes below hold people's saved goals: never rename or reshape them without converting old data.

import type { Goal } from './goals.ts';
import type { Task } from './tasks.ts';

const read = <T>(key: string): T[] => JSON.parse(localStorage.getItem(key) ?? '[]');
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

export const storage = {
  goals: () => read<Goal>('goals'),
  saveGoals: (goals: Goal[]) => write('goals', goals),
  tasks: () => read<Task>('tasks'),
  saveTasks: (tasks: Task[]) => write('tasks', tasks),
  done: () => read<string>('done'),
  saveDone: (done: Iterable<string>) => write('done', [...done]),
  language: () => (localStorage.getItem('language') === 'pt' ? 'pt' as const : 'en' as const),
  saveLanguage: (language: 'en' | 'pt') => localStorage.setItem('language', language),
};

// Asks the browser not to clear the goals when storage runs low.
navigator.storage?.persist?.().catch(() => {});
