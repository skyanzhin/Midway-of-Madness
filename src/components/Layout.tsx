import { Drama, ExternalLink, Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, NavLink } from '../lib/router';
import { useGameData } from '../lib/data';

export function Layout({ children }: { children: ReactNode }) {
  const { data, hasLocalChanges } = useGameData();
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Drama aria-hidden="true" /></span>
          <span><b>Темный карнавал</b><small>Dota 2, акт II — справочник билдов</small></span>
        </Link>
        <span className="header-mode"><i />Балаган безумия</span>
        <button className="icon-button mobile-menu" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Основная навигация">
          <NavLink to="/" end onClick={() => setOpen(false)}>Герои</NavLink>
          <NavLink to="/upgrades" onClick={() => setOpen(false)}>За шестеренки</NavLink>
          <NavLink to="/relics" onClick={() => setOpen(false)}>Реликвии</NavLink>
          <NavLink to="/synergies" onClick={() => setOpen(false)}>Связки героев</NavLink>
          <NavLink to="/exploits" onClick={() => setOpen(false)}>Абузы</NavLink>
          {import.meta.env.DEV && <a href="/local-admin/" onClick={() => setOpen(false)}>Админка</a>}
        </nav>
        <div className="header-meta">
          {hasLocalChanges && <span className="local-dot" title="Есть локальные изменения" />}
          <span>{data?.mode.gameBuild ? `Сборка ${data.mode.gameBuild}` : 'Загрузка'}</span>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div>
          <b>Midway Build Lab</b>
          <p>Неофициальный некоммерческий справочник. Не связан с Valve и не одобрен ею. Dota 2 и игровые материалы принадлежат Valve.</p>
        </div>
        <div className="source-links">
          {data?.sources.slice(0, 2).map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>{source.title}<ExternalLink size={13} /></a>)}
          <a href={`${import.meta.env.BASE_URL}third-party-notices.txt`} target="_blank" rel="noreferrer">Атрибуция и лицензии</a>
        </div>
      </footer>
    </div>
  );
}
