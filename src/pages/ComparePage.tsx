import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EntityIcon } from '../components/EntityIcon';
import { GameText } from '../components/GameText';
import { getHero, resolveBuild } from '../lib/builds';
import { useGameData } from '../lib/data';
import { useLanguage } from '../lib/language';
import { Link, useParams } from '../lib/router';
import { NotFoundPage } from './NotFoundPage';

export function ComparePage() {
  const { data } = useGameData();
  const { t } = useLanguage();
  const { heroId } = useParams();
  const hero = getHero(data || undefined, heroId);
  if (!data || !hero || !hero.available) return <NotFoundPage />;
  const recommended = hero.baseBuild.recommendedSouvenirs.filter((id) => hero.mainSouvenirIds.includes(id));
  const ids = [...new Set([...recommended, ...hero.mainSouvenirIds])].slice(0, 4);
  const builds = ids.map((id) => resolveBuild(hero, data, id)).filter((build) => build !== null);
  return <div className="page compare-page">
    <Link to={`/hero/${hero.id}`} className="back-link"><ArrowLeft /> {t('Вернуться к герою', 'Back to the hero')}</Link>
    <section className="page-intro"><span className="eyebrow">{t('Сравнение вариантов', 'Build comparison')}</span><h1>{t('Билды', 'Builds')} {hero.name}</h1><p>{t('Сопоставь рекомендуемые стартовые сувениры и выбери направление до начала забега.', 'Compare recommended starting souvenirs and choose a direction before the run.')}</p></section>
    <div className="compare-grid">{builds.map((build) => <article className="compare-card" key={build.startingSouvenir.id}>
      <div className="compare-card-heading"><EntityIcon src={build.startingSouvenir.icon} size="large" /><div><h2>{build.startingSouvenir.name}</h2><span>{build.quality === 'curated' ? t('Рекомендованная основа', 'Recommended foundation') : t('Адаптация по механике', 'Mechanics-based adaptation')}</span></div></div>
      <GameText text={build.notes} />
      <div className="compare-focus"><h3>{t('Связанные способности', 'Related abilities')}</h3>{(build.focusAbilityIds.length ? build.focusAbilityIds : build.skillOrder.slice(0, 1).map((step) => step.abilityId)).slice(0, 3).map((abilityId) => { const ability = hero.abilities.find((entry) => entry.id === abilityId); return ability ? <div key={ability.id}><EntityIcon src={ability.icon} size="small" /><span>{ability.name}</span></div> : null; })}</div>
      <div className="compare-core"><h3>{t('Главное', 'Core items')}</h3>{build.itemPriority.filter((priority) => priority.tier === 'Главное').slice(0, 2).map((priority) => { const item = data.items.find((entry) => entry.id === priority.itemId); return item ? <div key={item.id}><EntityIcon src={item.icon} size="small" /><span>{item.name}</span></div> : null; })}</div>
      <Link to={`/hero/${hero.id}?souvenir=${build.startingSouvenir.id}`} className="button button--secondary button--full">{t('Открыть билд', 'Open build')} <ArrowRight /></Link>
    </article>)}</div>
  </div>;
}
