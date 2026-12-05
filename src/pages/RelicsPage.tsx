import { Coins, Gem, LockKeyhole, Search, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EntityIcon } from '../components/EntityIcon';
import { GameText } from '../components/GameText';
import { RelicRecipe } from '../components/RelicRecipe';
import { useGameData } from '../lib/data';
import { useLanguage } from '../lib/language';
import { Link } from '../lib/router';

export function RelicsPage() {
  const { data } = useGameData();
  const { t } = useLanguage();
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
    <section className="page-intro"><div className="eyebrow"><Gem size={15} /> {t('Рецепты и пулы героев', 'Recipes and hero pools')}</div><h1>{t('Реликвии', 'Relics')}</h1><p>{t('Все характеристики, активные и пассивные эффекты, компоненты сборки и герои, которым реликвия доступна в режиме.', 'Every stat, active and passive effect, crafting component, and hero eligible to build each relic in this mode.')}</p></section>
    <div className="relic-browser-controls">
      <label className="search-field"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('Название, эффект или компонент', 'Name, effect, or component')} aria-label={t('Поиск реликвии', 'Relic search')} />{query && <button onClick={() => setQuery('')} aria-label={t('Очистить поиск', 'Clear search')}><X size={16} /></button>}</label>
      <label className="relic-hero-filter"><span>{t('Герой', 'Hero')}</span><select value={heroId} onChange={(event) => setHeroId(event.target.value)}><option value="all">{t('Все доступные герои', 'All available heroes')}</option>{availableHeroes.map((hero) => <option value={hero.id} key={hero.id}>{hero.name}</option>)}</select></label>
      <span className="result-count">{relics.length} / {totalRelics}</span>
    </div>
    {relics.length ? <div className="relic-catalog-grid">{relics.map((relic) => {
      const eligible = data.heroes.filter((hero) => hero.relicPool.includes(relic.id));
      const available = eligible.filter((hero) => hero.available);
      const hidden = eligible.filter((hero) => !hero.available);
      return <article className="relic-catalog-card" key={relic.id}>
        <header className="relic-catalog-heading"><EntityIcon src={relic.icon} size="large" /><div><h2>{relic.name}</h2>{relic.cost !== null && <span className="relic-price"><Coins /><GameText text={`${relic.cost} ${t('золота', 'gold')}`} /></span>}</div></header>
        <section className="relic-catalog-section"><h3>{t('Баффы и характеристики', 'Buffs and stats')}</h3><ul className="relic-stats">{relic.stats.map((stat) => <li key={stat}><GameText text={stat} /></li>)}</ul></section>
        <section className="relic-catalog-section"><h3>{t('Способности и эффекты', 'Abilities and effects')}</h3>{relic.description ? <GameText text={relic.description} /> : <p>{t('Отдельных активных способностей нет. Эффект предмета определяется его характеристиками.', 'No separate active abilities. The item effect is defined by its stats.')}</p>}</section>
        <div className="relic-craft"><RelicRecipe recipe={relic.recipe} /></div>
        <section className="relic-eligible-heroes"><h3><Users /> {t('На каких героях собирается', 'Eligible heroes')} <span>{available.length}</span></h3><div className="relic-hero-grid">{available.map((hero) => <Link className="relic-hero" to={`/hero/${hero.id}`} key={hero.id}><EntityIcon src={hero.icon} size="small" /><span>{hero.name}</span></Link>)}</div>
          {hidden.length > 0 && <details className="relic-hidden-heroes"><summary><LockKeyhole /> {t('Скрытые герои в файлах', 'Hidden heroes in the files')}: {hidden.length}</summary><div className="relic-hero-grid">{hidden.map((hero) => <span className="relic-hero is-hidden" key={hero.id}><EntityIcon src={hero.icon} size="small" /><span>{hero.name}</span></span>)}</div></details>}
        </section>
      </article>;
    })}</div> : <div className="empty-state"><Search /><h3>{t('Реликвия не найдена', 'Relic not found')}</h3><p>{t('Измените запрос или выберите другого героя.', 'Change the search or select another hero.')}</p><button className="button button--secondary" onClick={() => { setQuery(''); setHeroId('all'); }}>{t('Сбросить фильтры', 'Reset filters')}</button></div>}
  </div>;
}
