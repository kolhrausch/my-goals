import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { showError } from './dialogs.ts';
import { startYear, type Goal } from './goals.ts';
import { STRINGS, type Language, type Strings } from './i18n.ts';
import { storage } from './storage.ts';
import { dayKey, doneKey, type DoneSet, type Task } from './tasks.ts';

type Store = {
  goals: Goal[];
  /** Adds new goals and replaces the ones that share an id. */
  saveGoals: (...changed: Goal[]) => void;
  removeGoal: (id: string) => void;
  tasks: Task[];
  saveTask: (task: Task) => void;
  removeTask: (id: string) => void;
  done: DoneSet;
  toggleDone: (taskId: string, day: string) => void;
  /** Today as YYYY-MM-DD. Moves on by itself at midnight. */
  today: string;
  year: number;
  setYear: (year: number) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  t: Strings;
};

const Context = createContext<Store | null>(null);

export function useStore(): Store {
  const store = use(Context);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function upsert<T extends { id: string }>(list: T[], changed: T[]): T[] {
  return [...new Map([...list, ...changed].map(item => [item.id, item])).values()];
}

function useToday(): string {
  const [today, setToday] = useState(() => dayKey(new Date()));
  useEffect(() => {
    const check = () => setToday(dayKey(new Date()));
    const timer = setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState(storage.goals);
  const [tasks, setTasks] = useState(storage.tasks);
  const [done, setDone] = useState<DoneSet>(() => new Set(storage.done()));
  const [language, setLanguage] = useState<Language>(storage.language);
  const [year, setYear] = useState(() => startYear(new Date()));
  const today = useToday();
  const t = STRINGS[language];

  /** Shows a change only after it was saved. */
  const commit = <T,>(value: T, save: (value: T) => void, show: (value: T) => void) => {
    try {
      save(value);
    } catch {
      showError(t.saveFailed);
      return;
    }
    show(value);
  };

  const store: Store = {
    goals,
    saveGoals: (...changed) => commit(upsert(goals, changed), storage.saveGoals, setGoals),
    removeGoal: id => commit(goals.filter(g => g.id !== id), storage.saveGoals, setGoals),
    tasks,
    saveTask: task => commit(upsert(tasks, [task]), storage.saveTasks, setTasks),
    removeTask: id => {
      commit(tasks.filter(task => task.id !== id), storage.saveTasks, setTasks);
      commit<DoneSet>(new Set([...done].filter(key => !key.startsWith(`${id}|`))), storage.saveDone, setDone);
    },
    done,
    toggleDone: (taskId, day) => {
      const next = new Set(done);
      const key = doneKey(taskId, day);
      if (!next.delete(key)) next.add(key);
      commit<DoneSet>(next, storage.saveDone, setDone);
    },
    today,
    year,
    setYear,
    language,
    setLanguage: next => commit(next, storage.saveLanguage, setLanguage),
    t,
  };
  return <Context value={store}>{children}</Context>;
}
