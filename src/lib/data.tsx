import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { GameData, Hero } from '../types';

const STORAGE_KEY = 'midway-builds-custom-data-v1';

interface DataContextValue {
  data: GameData | null;
  error: string;
  hasLocalChanges: boolean;
  updateHero: (hero: Hero) => void;
  importData: (value: GameData) => void;
  resetData: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function validateGameData(value: unknown): value is GameData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<GameData>;
  return data.schemaVersion === 3 && Array.isArray(data.heroes) && data.heroes.length > 0
    && Array.isArray(data.items) && Array.isArray(data.souvenirs) && Array.isArray(data.upgradeBranches)
    && !!data.mode && typeof data.mode.name === 'string';
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<GameData | null>(null);
  const [error, setError] = useState('');
  const [hasLocalChanges, setHasLocalChanges] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/game.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const original = await response.json();
        if (!validateGameData(original) || !Array.isArray(original.synergies) || !Array.isArray(original.exploits)) throw new Error('Некорректная схема game.json');
        if (cancelled) return;
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          try {
            const custom = JSON.parse(stored);
            if (validateGameData(custom)) {
              setData({
                ...custom,
                synergies: original.synergies,
                exploits: original.exploits,
              });
              setHasLocalChanges(true);
              return;
            }
          } catch {
            localStorage.removeItem(STORAGE_KEY);
          }
        }
        setData(original);
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'Не удалось загрузить данные');
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  function persist(next: GameData) {
    setData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setHasLocalChanges(true);
      setError('');
    } catch {
      setError('Изменения применены, но браузер не смог сохранить их локально. Экспортируйте JSON.');
    }
  }

  const value: DataContextValue = {
    data,
    error,
    hasLocalChanges,
    updateHero(hero) {
      if (!data) return;
      persist({ ...data, heroes: data.heroes.map((entry) => entry.id === hero.id ? hero : entry) });
    },
    importData(value) {
      if (!validateGameData(value)) throw new Error('Файл не соответствует схеме данных версии 3.');
      persist({
        ...value,
        synergies: Array.isArray(value.synergies) ? value.synergies : data?.synergies || [],
        exploits: Array.isArray(value.exploits) ? value.exploits : data?.exploits || [],
      });
    },
    resetData() {
      localStorage.removeItem(STORAGE_KEY);
      setHasLocalChanges(false);
      setError('');
      fetch(`${import.meta.env.BASE_URL}data/game.json`).then((response) => response.json()).then(setData);
    },
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useGameData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useGameData должен вызываться внутри DataProvider');
  return context;
}
