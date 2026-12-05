import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { GameData, Hero } from '../types';
import { useLanguage } from './language';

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

export function DataProvider({ children, initialData = null }: { children: ReactNode; initialData?: GameData | null }) {
  const { language, t } = useLanguage();
  const [data, setData] = useState<GameData | null>(initialData);
  const [error, setError] = useState('');
  const [hasLocalChanges, setHasLocalChanges] = useState(false);
  const dataFile = language === 'en' ? 'game.en.json' : 'game.json';

  useEffect(() => {
    if (initialData) return;
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/${dataFile}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const original = await response.json();
        if (!validateGameData(original) || !Array.isArray(original.synergies) || !Array.isArray(original.exploits)) throw new Error('Invalid game data schema');
        if (cancelled) return;
        const stored = language === 'ru' ? localStorage.getItem(STORAGE_KEY) : null;
        if (stored) {
          try {
            const custom = JSON.parse(stored);
            if (validateGameData(custom)) {
              setData({ ...custom, synergies: original.synergies, exploits: original.exploits });
              setHasLocalChanges(true);
              return;
            }
          } catch { localStorage.removeItem(STORAGE_KEY); }
        }
        setData(original);
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : t('Не удалось загрузить данные', 'Failed to load game data'));
      }
    }
    load();
    return () => { cancelled = true; };
  }, [dataFile, initialData, language, t]);

  function persist(next: GameData) {
    setData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setHasLocalChanges(true);
      setError('');
    } catch { setError(t('Изменения применены только на этой странице. Экспортируйте JSON.', 'Changes were applied only to this page. Export the JSON.')); }
  }
  const value: DataContextValue = {
    data, error, hasLocalChanges,
    updateHero(hero) {
      if (!data) return;
      persist({ ...data, heroes: data.heroes.map((entry) => entry.id === hero.id ? hero : entry) });
    },
    importData(value) {
      if (!validateGameData(value)) throw new Error(t('Файл не соответствует схеме данных версии 3.', 'The file does not match data schema version 3.'));
      persist({ ...value, synergies: Array.isArray(value.synergies) ? value.synergies : data?.synergies || [], exploits: Array.isArray(value.exploits) ? value.exploits : data?.exploits || [] });
    },
    resetData() {
      localStorage.removeItem(STORAGE_KEY);
      setHasLocalChanges(false);
      setError('');
      fetch(`${import.meta.env.BASE_URL}data/${dataFile}`).then((response) => response.json()).then(setData);
    },
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useGameData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useGameData must be used inside DataProvider');
  return context;
}
