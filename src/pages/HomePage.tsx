import { ArrowRight, Check, LockKeyhole, Search, Sparkles, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from '../lib/router';
import { EntityIcon } from '../components/EntityIcon';
import { GameText } from '../components/GameText';
import { heroRoles } from '../lib/builds';
import { useGameData } from '../lib/data';

const ATTRIBUTES = ['Все', 'Сила', 'Ловкость', 'Интеллект', 'Универсальный'];

export function HomePage() {
  const { data } = useGameData();
  const [query, setQuery] = useState('');
  const [attribute, setAttribute] = useState('Все');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const heroes = useMemo(() => {
    if (!data) return [];
    const normalized = query.trim().toLowerCase();
    return data.heroes.filter((hero) => (!normalized || hero.name.toLowerCase().includes(normalized))
      && (attribute === 'Все' || hero.primaryAttribute === attribute)
      && (!onlyAvailable || hero.available));
  }, [data, query, attribute, onlyAvailable]);

  if (!data) return null;
  return (
    <div className="page home-page">
      <section className="home-hero">
        <div className="eyebrow"><Sparkles size={15} /> Справочник билдов</div>
        <h1>Выбери героя<br />и стартовый сувенир</h1>
        <p>Укажи, что предложили в «Парадной». Справочник покажет развитие этой ветки: способности, примочки, покупки и постоянные улучшения.</p>
        <div className="mode-facts">
          <span><Users /> 4 игрока</span><span><Check /> 15 раундов</span><span><Sparkles /> {data.souvenirs.length} сувениров</span>
        </div>
      </section>

      <section className="hero-browser" aria-labelledby="heroes-title">
        <div className="section-heading visually-hidden">
          <h2 id="heroes-title">Выбери героя</h2>
          <span className="result-count">{heroes.length} из {data.heroes.length}</span>
        </div>
        <div className="browser-controls">
          <label className="search-field"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти героя…" aria-label="Поиск героя" />{query && <button onClick={() => setQuery('')} aria-label="Очистить поиск"><X size={16} /></button>}</label>
          <div className="filter-chips" aria-label="Фильтр по атрибуту">
            {ATTRIBUTES.map((entry) => <button className={attribute === entry ? 'chip is-active' : 'chip'} onClick={() => setAttribute(entry)} key={entry}>{entry}</button>)}
          </div>
          <label className="availability-toggle"><input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} /><span>Только доступные</span></label>
        </div>
        {heroes.length ? (
          <div className="hero-grid">
            {heroes.map((hero) => (
              <Link to={`/hero/${hero.id}`} className={hero.available ? 'hero-card' : 'hero-card is-locked'} key={hero.id}>
                <div className="hero-portrait"><EntityIcon src={hero.icon} alt={hero.name} size="hero" /></div>
                <div className="hero-card-body">
                  <div className="hero-card-title"><h3>{hero.name}</h3><span className={`attribute attribute--${hero.primaryAttribute}`}><i />{hero.primaryAttribute}</span></div>
                  <div className="hero-roles">{heroRoles(hero).map((role) => <span key={role}>{role}</span>)}</div>
                  <div className="hero-card-meta">
                    {hero.available ? <span>{hero.mainSouvenirIds.length} стартовых сувениров</span> : <span><LockKeyhole size={13} /> Скоро в режиме</span>}
                    {!hero.unlockedByDefault && hero.available && <span>100 шестерёнок</span>}
                    <ArrowRight className="hero-card-arrow" size={18} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state"><Search /><h3>Герой не найден</h3><p>Измени запрос или сбрось фильтры.</p><button className="button button--secondary" onClick={() => { setQuery(''); setAttribute('Все'); setOnlyAvailable(false); }}>Сбросить фильтры</button></div>
        )}
      </section>
      <aside className="data-note"><GameText text={data.mode.disclaimer} /></aside>
    </div>
  );
}
