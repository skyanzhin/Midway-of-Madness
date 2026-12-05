import { ArrowRight, Check, LockKeyhole, Search, Sparkles, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from '../lib/router';
import { EntityIcon } from '../components/EntityIcon';
import { GameText } from '../components/GameText';
import { heroRoles } from '../lib/builds';
import { useGameData } from '../lib/data';
import { useLanguage } from '../lib/language';

const ATTRIBUTES = [
  { id: 'all', value: '', ru: 'Все', en: 'All' },
  { id: 'str', value: 'Сила', ru: 'Сила', en: 'Strength' },
  { id: 'agi', value: 'Ловкость', ru: 'Ловкость', en: 'Agility' },
  { id: 'int', value: 'Интеллект', ru: 'Интеллект', en: 'Intelligence' },
  { id: 'uni', value: 'Универсальный', ru: 'Универсальный', en: 'Universal' },
];
const ROLE_EN: Record<string, string> = { 'Атака': 'Attack', 'Заклинания': 'Spells', 'Поддержка': 'Support', 'Контроль': 'Control', 'Выживание': 'Survival', 'Призыв': 'Summons', 'Мобильность': 'Mobility' };

export function HomePage() {
  const { data } = useGameData();
  const { language, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [attribute, setAttribute] = useState('all');
  const [showHidden, setShowHidden] = useState(false);
  const heroes = useMemo(() => {
    if (!data) return [];
    const normalized = query.trim().toLowerCase();
    const selected = ATTRIBUTES.find((entry) => entry.id === attribute);
    const expected = language === 'en' ? selected?.en : selected?.value;
    return data.heroes.filter((hero) => (!normalized || hero.name.toLowerCase().includes(normalized))
      && (attribute === 'all' || hero.primaryAttribute === expected)
      && (showHidden || hero.available));
  }, [data, query, attribute, showHidden, language]);
  if (!data) return null;
  return <div className="page home-page">
    <section className="home-hero">
      <div className="eyebrow"><Sparkles size={15} /> {t('Справочник билдов DotaSage', 'DotaSage build compendium')}</div>
      <h1>{t('Балаган безумия: билды и гайды', 'Midway of Madness: builds and guides')}</h1>
      <p>{t('Выбери героя и стартовый сувенир в «Парадной». DotaSage покажет способности, примочки, покупки, рецепты реликвий и постоянные улучшения.', 'Choose a hero and a starting souvenir in the Front Hall. DotaSage will show abilities, augments, purchases, relic recipes, and permanent upgrades.')}</p>
      <div className="mode-facts"><span><Users /> {t('4 игрока', '4 players')}</span><span><Check /> {t('15 раундов', '15 rounds')}</span><span><Sparkles /> {data.souvenirs.length} {t('сувениров', 'souvenirs')}</span></div>
    </section>
    <section className="hero-browser" aria-labelledby="heroes-title">
      <div className="section-heading visually-hidden"><h2 id="heroes-title">{t('Выбери героя', 'Choose a hero')}</h2><span className="result-count">{heroes.length} / {data.heroes.length}</span></div>
      <div className="browser-controls">
        <label className="search-field"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('Найти героя…', 'Find a hero…')} aria-label={t('Поиск героя', 'Hero search')} />{query && <button onClick={() => setQuery('')} aria-label={t('Очистить поиск', 'Clear search')}><X size={16} /></button>}</label>
        <div className="filter-chips" aria-label={t('Фильтр по атрибуту', 'Filter by attribute')}>{ATTRIBUTES.map((entry) => <button className={attribute === entry.id ? 'chip is-active' : 'chip'} onClick={() => setAttribute(entry.id)} key={entry.id}>{t(entry.ru, entry.en)}</button>)}</div>
        <label className="availability-toggle"><input type="checkbox" checked={showHidden} onChange={(event) => setShowHidden(event.target.checked)} /><span>{t('Показывать скрытых', 'Show hidden heroes')}</span></label>
      </div>
      {heroes.length ? <div className="hero-grid">{heroes.map((hero) => <Link to={`/hero/${hero.id}`} className={hero.available ? 'hero-card' : 'hero-card is-locked'} key={hero.id}>
        <div className="hero-portrait"><EntityIcon src={hero.icon} alt={hero.name} size="hero" /></div>
        <div className="hero-card-body"><div className="hero-card-title"><h3>{hero.name}</h3><span className={`attribute attribute--${hero.primaryAttribute}`}><i />{hero.primaryAttribute}</span></div>
          <div className="hero-roles">{heroRoles(hero).map((role) => <span key={role}>{t(role, ROLE_EN[role] || role)}</span>)}</div>
          <div className="hero-card-meta">{hero.available ? <span>{hero.mainSouvenirIds.length} {t('стартовых сувениров', 'starting souvenirs')}</span> : <span><LockKeyhole size={13} /> {t('Скоро в режиме', 'Coming to the mode')}</span>}{!hero.unlockedByDefault && hero.available && <span>100 {t('шестеренок', 'Cogs')}</span>}<ArrowRight className="hero-card-arrow" size={18} /></div>
        </div>
      </Link>)}</div> : <div className="empty-state"><Search /><h3>{t('Герой не найден', 'Hero not found')}</h3><p>{t('Измени запрос или сбрось фильтры.', 'Change the search or reset the filters.')}</p><button className="button button--secondary" onClick={() => { setQuery(''); setAttribute('all'); setShowHidden(false); }}>{t('Сбросить фильтры', 'Reset filters')}</button></div>}
    </section>
    <aside className="data-note"><GameText text={data.mode.disclaimer} /></aside>
  </div>;
}
