import React from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { DataProvider } from './lib/data';
import { LanguageProvider, type Language } from './lib/language';
import { RouterProvider } from './lib/router';
import type { GameData } from './types';

export function renderApp(route: string, language: Language, data: GameData) {
  return renderToString(<React.StrictMode><LanguageProvider initialLanguage={language}><DataProvider initialData={data}><RouterProvider initialRoute={route}><App /></RouterProvider></DataProvider></LanguageProvider></React.StrictMode>);
}
