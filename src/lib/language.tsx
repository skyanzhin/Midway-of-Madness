import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'ru' | 'en';
const STORAGE_KEY = 'dotasage-language';

interface LanguageContextValue {
  language: Language;
  t: (ru: string, en: string) => string;
  setLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function languageFromPath(pathname: string): Language | null {
  return pathname.match(/^\/(ru|en)(?:\/|$)/)?.[1] as Language | null || null;
}

export function detectLanguage(): Language {
  if (typeof window === 'undefined') return 'ru';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'ru' || stored === 'en') return stored;
  return window.navigator.languages.some((entry) => entry.toLowerCase().startsWith('ru')) ? 'ru' : 'en';
}

export function pathWithLanguage(pathname: string, language: Language) {
  const stripped = pathname.replace(/^\/(ru|en)(?=\/|$)/, '') || '/midway-of-madness/';
  return `/${language}${stripped.startsWith('/') ? stripped : `/${stripped}`}`;
}

export function LanguageProvider({ children, initialLanguage }: { children: ReactNode; initialLanguage?: Language }) {
  const [language, setLanguageState] = useState<Language>(() => initialLanguage || (typeof window !== 'undefined' && languageFromPath(window.location.pathname)) || detectLanguage());
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const value = useMemo<LanguageContextValue>(() => ({
    language,
    t: (ru, en) => language === 'en' ? en : ru,
    setLanguage(next) {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(STORAGE_KEY, next);
      setLanguageState(next);
      const destination = `${pathWithLanguage(window.location.pathname, next)}${window.location.search}`;
      window.location.assign(destination);
    },
  }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
