import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { useGameData } from './lib/data';
import { useRoute } from './lib/router';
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
  const route = useRoute();
  const path = route.split('?')[0];
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  if (!data) return <div className="app-loading">{error ? <><AlertCircle /><h1>Данные не загрузились</h1><p>{error}</p><button className="button button--primary" onClick={() => window.location.reload()}>Попробовать снова</button></> : <><LoaderCircle className="spin" /><h1>Открываем балаган…</h1><p>Загружаем героев, сувениры и билды</p></>}</div>;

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
