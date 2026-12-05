import { Drama, ExternalLink, Languages, Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, NavLink } from '../lib/router';
import { useGameData } from '../lib/data';
import { useLanguage } from '../lib/language';

export function Layout({ children }: { children: ReactNode }) {
  const { data, hasLocalChanges } = useGameData();
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Drama aria-hidden="true" /></span>
          <span><b>DotaSage</b><small>{t('Гайды и билды Dota 2', 'Dota 2 guides and builds')}</small></span>
        </Link>
        <span className="header-mode"><i />{data?.mode.name || 'Midway of Madness'}</span>
        <div className="language-switch" aria-label={t('Язык сайта', 'Site language')}><Languages aria-hidden="true" /><button className={language === 'ru' ? 'is-active' : ''} onClick={() => language !== 'ru' && setLanguage('ru')} aria-pressed={language === 'ru'}>RU</button><button className={language === 'en' ? 'is-active' : ''} onClick={() => language !== 'en' && setLanguage('en')} aria-pressed={language === 'en'}>EN</button></div>
        <button className="icon-button mobile-menu" aria-label={open ? t('Закрыть меню', 'Close menu') : t('Открыть меню', 'Open menu')} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label={t('Основная навигация', 'Main navigation')}>
          <NavLink to="/" end onClick={() => setOpen(false)}>{t('Герои', 'Heroes')}</NavLink>
          <NavLink to="/upgrades" onClick={() => setOpen(false)}>{t('За шестеренки', 'Cog upgrades')}</NavLink>
          <NavLink to="/relics" onClick={() => setOpen(false)}>{t('Реликвии', 'Relics')}</NavLink>
          <NavLink to="/synergies" onClick={() => setOpen(false)}>{t('Связки героев', 'Hero synergies')}</NavLink>
          <NavLink to="/exploits" onClick={() => setOpen(false)}>{t('Абузы', 'Exploits')}</NavLink>
          {import.meta.env.DEV && <a href="/local-admin/" onClick={() => setOpen(false)}>{t('Админка', 'Admin')}</a>}
        </nav>
        <div className="header-meta">{hasLocalChanges && <span className="local-dot" title={t('Есть локальные изменения', 'Local changes are present')} />}<span>{data?.mode.gameBuild ? `${t('Сборка', 'Build')} ${data.mode.gameBuild}` : t('Загрузка', 'Loading')}</span></div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div><b>DotaSage</b><p>{t('Неофициальный некоммерческий справочник. Не связан с Valve и не одобрен ею. Dota 2 и игровые материалы принадлежат Valve.', 'Unofficial non-commercial compendium. Not affiliated with or endorsed by Valve. Dota 2 and game materials belong to Valve.')}</p></div>
        <div className="source-links">
          {data?.sources.slice(0, 2).map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>{source.title}<ExternalLink size={13} /></a>)}
          <a href={`${import.meta.env.BASE_URL}third-party-notices.txt`} target="_blank" rel="noreferrer">{t('Атрибуция и лицензии', 'Attribution and licenses')}</a>
        </div>
      </footer>
    </div>
  );
}
