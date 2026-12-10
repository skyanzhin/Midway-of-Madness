import { ArrowLeft, ChevronRight, LockKeyhole, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from '../lib/router';
import { BuildView } from '../components/BuildView';
import { EntityIcon } from '../components/EntityIcon';
import { GameText } from '../components/GameText';
import { getDefaultSouvenir, getHero, heroRoles, resolveBuild } from '../lib/builds';
import { useGameData } from '../lib/data';
import { NotFoundPage } from './NotFoundPage';

export function HeroPage() {
  const { heroId } = useParams();
  const { data } = useGameData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const hero = getHero(data || undefined, heroId);
  const defaultSouvenir = hero && data ? getDefaultSouvenir(hero, data) : undefined;
  const starterPool = hero ? hero.souvenirPool : [];
  const requestedId = searchParams.get('souvenir');
  const selectedId = starterPool.includes(requestedId || '') ? requestedId! : defaultSouvenir?.id || '';
  const build = useMemo(() => hero && data && selectedId ? resolveBuild(hero, data, selectedId) : null, [hero, data, selectedId]);

  if (!data || !hero) return <NotFoundPage />;
  const souvenirs = starterPool.map((id) => data.souvenirs.find((entry) => entry.id === id)).filter((entry) => entry !== undefined).filter((souvenir) => souvenir.name.toLowerCase().includes(query.toLowerCase()));
  const selected = data.souvenirs.find((entry) => entry.id === selectedId);

  return (
    <div className="hero-page">
      <section className="hero-header">
        <div className="hero-header-art"><EntityIcon src={hero.icon} alt={hero.name} size="hero" /></div>
        <div className="hero-header-content">
          <Link to="/" className="back-link"><ArrowLeft /> Все герои</Link>
          <div className="eyebrow">{hero.primaryAttribute} · {hero.unlockedByDefault ? 'Доступен сразу' : '100 шестеренок'}</div>
          <h1>{hero.name}</h1>
          <div className="hero-roles">{heroRoles(hero).map((role) => <span key={role}>{role}</span>)}</div>
          <Link to={`/hero/${hero.id}/compare`} className="compare-link">Сравнение рекомендуемых вариантов →</Link>
          <GameText text={hero.summary || `Полный каталог способностей, сувениров и примочек ${hero.name} в режиме.`} />
        </div>
        <div className="hero-quick-stats">{Object.entries(hero.stats).slice(0, 4).map(([key, value]) => <div key={key}><small>{key}</small><b><GameText text={value} /></b></div>)}</div>
      </section>

      {!hero.available ? (
        <div className="page locked-page"><LockKeyhole /><h2>Герой еще не открыт в режиме</h2><p>Valve откроет этого героя с главой «Ритуал призыва». Каталог способностей и сувениров уже доступен, но рабочий билд пока не публикуется.</p><details className="compendium-details"><summary>Способности героя <ChevronRight /></summary><div className="ability-catalog">{hero.abilities.map((ability) => <div key={ability.id}><EntityIcon src={ability.icon} /><span><b>{ability.name}</b><GameText text={ability.description || ability.modeText} /></span></div>)}</div></details></div>
      ) : (
        <>
          <section className="souvenir-picker page">
            <div className="section-heading"><div><span className="step-kicker">Шаг 02</span><h2>Что предложили в «Парадной»?</h2><p>Выбери стартовый сувенир — билд ниже изменится.</p></div><label className="search-field search-field--compact"><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти сувенир…" aria-label="Поиск сувенира" />{query && <button onClick={() => setQuery('')} aria-label="Очистить"><X /></button>}</label></div>
            {souvenirs.length ? <div className="souvenir-grid">{souvenirs.map((souvenir) => {
              const recommended = hero.baseBuild.recommendedSouvenirs.includes(souvenir.id);
              return <button className={selectedId === souvenir.id ? 'souvenir-card is-selected' : 'souvenir-card'} key={souvenir.id} onClick={() => setSearchParams({ souvenir: souvenir.id })} aria-pressed={selectedId === souvenir.id}><EntityIcon src={souvenir.icon} /><span><b>{souvenir.name}</b><small>{hero.mainSouvenirIds.includes(souvenir.id) ? 'Main' : 'Flex'}</small>{recommended && <small>Рекомендован</small>}</span>{selectedId === souvenir.id && <span className="selected-check">✓</span>}</button>;
            })}</div> : <div className="empty-state"><p>По запросу ничего не найдено.</p><button className="button button--secondary" onClick={() => setQuery('')}>Сбросить поиск</button></div>}
          </section>
          {build && selected && <div className="page build-page"><BuildView hero={hero} build={build} /></div>}
        </>
      )}
    </div>
  );
}
