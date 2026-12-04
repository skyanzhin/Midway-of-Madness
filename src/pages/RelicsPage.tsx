import { Coins, Gem, LockKeyhole, Search, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EntityIcon } from '../components/EntityIcon';
import { GameText } from '../components/GameText';
import { RelicRecipe } from '../components/RelicRecipe';
import { useGameData } from '../lib/data';
import { Link } from '../lib/router';

export function RelicsPage() {
  const { data } = useGameData();
  const [query, setQuery] = useState('');
  const [heroId, setHeroId] = useState('all');
  const availableHeroes = useMemo(() => data?.heroes.filter((hero) => hero.available) || [], [data]);
  const relics = useMemo(() => {
    if (!data) return [];
    const normalized = query.trim().toLowerCase();
    return data.items.filter((item) => item.kind === 'relic'
      && (heroId === 'all' || data.heroes.find((hero) => hero.id === heroId)?.relicPool.includes(item.id))
      && (!normalized || [item.name, item.description, item.recipe, ...item.stats].join(' ').toLowerCase().includes(normalized)));
  }, [data, query, heroId]);
  if (!data) return null;
  const totalRelics = data.items.filter((item) => item.kind === 'relic').length;
  return <div className="page relics-page">
    <section className="page-intro">
      <div className="eyebrow"><Gem size={15} /> Рецепты и пулы героев</div>
      <h1>Реликвии</h1>
      <p>Все характеристики, активные и пассивные эффекты, компоненты сборки и герои, которым реликвия доступна в режиме.</p>
    </section>
    <div className="relic-browser-controls">
      <label className="search-field"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Название, эффект или компонент" aria-label="Поиск реликвии" />{query && <button onClick={() => setQuery('')} aria-label="Очистить поиск"><X size={16} /></button>}</label>
      <label className="relic-hero-filter"><span>Герой</span><select value={heroId} onChange={(event) => setHeroId(event.target.value)}><option value="all">Все доступные герои</option>{availableHeroes.map((hero) => <option value={hero.id} key={hero.id}>{hero.name}</option>)}</select></label>
      <span className="result-count">{relics.length} из {totalRelics}</span>
    </div>
    {relics.length ? <div className="relic-catalog-grid">{relics.map((relic) => {
      const eligible = data.heroes.filter((hero) => hero.relicPool.includes(relic.id));
      const available = eligible.filter((hero) => hero.available);
      const hidden = eligible.filter((hero) => !hero.available);
      return <article className="relic-catalog-card" key={relic.id}>
        <header className="relic-catalog-heading"><EntityIcon src={relic.icon} size="large" /><div><h2>{relic.name}</h2>{relic.cost !== null && <span className="relic-price"><Coins /><GameText text={`${relic.cost} золота`} /></span>}</div></header>
        <section className="relic-catalog-section"><h3>Баффы и характеристики</h3><ul className="relic-stats">{relic.stats.map((stat) => <li key={stat}><GameText text={stat} /></li>)}</ul></section>
        <section className="relic-catalog-section"><h3>Способности и эффекты</h3>{relic.description ? <GameText text={relic.description} /> : <p>Отдельных активных способностей нет. Эффект предмета определяется его характеристиками.</p>}</section>
        <div className="relic-craft"><RelicRecipe recipe={relic.recipe} /></div>
        <section className="relic-eligible-heroes"><h3><Users /> На каких героях собирается <span>{available.length}</span></h3><div className="relic-hero-grid">{available.map((hero) => <Link className="relic-hero" to={`/hero/${hero.id}`} key={hero.id}><EntityIcon src={hero.icon} size="small" /><span>{hero.name}</span></Link>)}</div>
          {hidden.length > 0 && <details className="relic-hidden-heroes"><summary><LockKeyhole /> Скрытые герои в файлах: {hidden.length}</summary><div className="relic-hero-grid">{hidden.map((hero) => <span className="relic-hero is-hidden" key={hero.id}><EntityIcon src={hero.icon} size="small" /><span>{hero.name}</span></span>)}</div></details>}
        </section>
      </article>;
    })}</div> : <div className="empty-state"><Search /><h3>Реликвия не найдена</h3><p>Измените запрос или выберите другого героя.</p><button className="button button--secondary" onClick={() => { setQuery(''); setHeroId('all'); }}>Сбросить фильтры</button></div>}
  </div>;
}
