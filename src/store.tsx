import { createContext, use, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';
import { database } from './connection';
import { startYear, type Goal } from './goals.ts';
import { STRINGS, type Language, type Strings } from './i18n.ts';

const LANGUAGE_KEY = 'language';

type Store = {
  goals: Goal[];
  /** Adds new goals and replaces the ones that share an id. */
  save: (...changed: Goal[]) => void;
  remove: (id: string) => void;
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

export function StoreProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState(database.goals);
  const [language, setLanguage] = useState<Language>(() => (database.setting(LANGUAGE_KEY) === 'pt' ? 'pt' : 'en'));
  const [year, setYear] = useState(() => startYear(new Date()));
  const t = STRINGS[language];

  /** Runs a write and reports a failure, so the screen never shows something that was not saved. */
  const saved = (write: () => void) => {
    try {
      write();
      return true;
    } catch {
      Alert.alert(t.saveFailed);
      return false;
    }
  };

  const store: Store = {
    goals,
    save: (...changed) => {
      if (saved(() => database.saveGoals(changed))) setGoals(database.goals());
    },
    remove: id => {
      if (saved(() => database.deleteGoal(id))) setGoals(database.goals());
    },
    year,
    setYear,
    language,
    setLanguage: next => {
      if (saved(() => database.saveSetting(LANGUAGE_KEY, next))) setLanguage(next);
    },
    t,
  };
  return <Context value={store}>{children}</Context>;
}
