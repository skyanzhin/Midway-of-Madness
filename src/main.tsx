import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { DataProvider } from './lib/data';
import { LanguageProvider, detectLanguage, languageFromPath } from './lib/language';
import { RouterProvider } from './lib/router';
import type { GameData } from './types';
import './styles.css';

async function start() {
  const language = languageFromPath(window.location.pathname) || detectLanguage();
  let initialData: GameData | null = null;
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/${language === 'en' ? 'game.en.json' : 'game.json'}`);
    if (response.ok) initialData = await response.json();
  } catch { }
  const content = <React.StrictMode><LanguageProvider initialLanguage={language}><DataProvider initialData={initialData}><RouterProvider><App /></RouterProvider></DataProvider></LanguageProvider></React.StrictMode>;
  const root = document.getElementById('root')!;
  if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, content);
  else ReactDOM.createRoot(root).render(content);
}
start();
