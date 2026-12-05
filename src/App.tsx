import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { useGameData } from './lib/data';
import { useRoute, canonicalPath } from './lib/router';
import { useLanguage } from './lib/language';
import { HeroPage } from './pages/HeroPage';
import { ComparePage } from './pages/ComparePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { UpgradesPage } from './pages/UpgradesPage';
import { SynergiesPage } from './pages/SynergiesPage';
import { ExploitsPage } from './pages/ExploitsPage';
import { RelicsPage } from './pages/RelicsPage';

export function App() {
  const { data, error } = useGameData();
  const { t } = useLanguage();
  const route = useRoute();
  const path = canonicalPath(route.split('?')[0]);
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  if (!data) return <div className="app-loading">{error ? <><AlertCircle /><h1>{t('Данные не загрузились', 'Data failed to load')}</h1><p>{error}</p><button className="button button--primary" onClick={() => window.location.reload()}>{t('Попробовать снова', 'Try again')}</button></> : <><LoaderCircle className="spin" /><h1>{t('Открываем справочник…', 'Loading the compendium…')}</h1><p>{t('Загружаем героев, сувениры и билды', 'Loading heroes, souvenirs, and builds')}</p></>}</div>;

  let page;
  if (path === '/') page = <HomePage />;
  else if (/^\/hero\/[^/]+\/compare$/.test(path)) page = <ComparePage />;
  else if (/^\/hero\/[^/]+$/.test(path)) page = <HeroPage />;
  else if (path === '/upgrades') page = <UpgradesPage />;
  else if (path === '/relics') page = <RelicsPage />;
  else if (path === '/synergies') page = <SynergiesPage />;
  else if (path === '/exploits') page = <ExploitsPage />;
  else page = <NotFoundPage />;
  return <Layout>{page}</Layout>;
}
