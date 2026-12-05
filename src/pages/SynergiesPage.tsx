import { Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GameText } from '../components/GameText';
import { StrategyEntities } from '../components/StrategyEntities';
import { useGameData } from '../lib/data';
import { useLanguage } from '../lib/language';

export function SynergiesPage() {
  const { data } = useGameData();
  const { t } = useLanguage();
  const [teamSize, setTeamSize] = useState(0);
  const synergies = useMemo(() => data?.synergies.filter((synergy) => !teamSize || synergy.heroIds.length === teamSize) || [], [data, teamSize]);
  if (!data) return null;
  const filters = [{ value: 0, ru: 'Все составы', en: 'All teams' }, { value: 2, ru: '2 героя', en: '2 heroes' }, { value: 3, ru: '3 героя', en: '3 heroes' }, { value: 4, ru: '4 героя', en: '4 heroes' }];
  return <div className="page strategy-page">
    <section className="page-intro"><div className="eyebrow"><Users size={15} /> {t('Командные механики', 'Team mechanics')}</div><h1>{t('Связки героев', 'Hero synergies')}</h1><p>{t('Готовые взаимодействия для групп от двух до четырех человек: почему состав работает и как действовать на арене.', 'Team combinations for two to four players: why each lineup works and how to execute it on the arena.')}</p></section>
    <div className="filter-chips strategy-filters" aria-label={t('Число героев в связке', 'Heroes per synergy')}>{filters.map((filter) => <button className={teamSize === filter.value ? 'chip is-active' : 'chip'} onClick={() => setTeamSize(filter.value)} key={filter.value}>{t(filter.ru, filter.en)}</button>)}</div>
    <div className="strategy-grid">{synergies.map((synergy) => <article className="strategy-card" key={synergy.id}>
      <div className="strategy-card-heading"><span className="team-size-badge">{synergy.heroIds.length} {t('героя', 'heroes')}</span><h2>{synergy.name}</h2></div>
      <StrategyEntities heroIds={synergy.heroIds} souvenirIds={synergy.souvenirIds} />
      <div className="strategy-explanation"><h3>{t('Суть связки', 'Core idea')}</h3><GameText text={synergy.essence} /></div>
      <div className="strategy-explanation"><h3>{t('В чем сила', 'Why it works')}</h3><GameText text={synergy.strength} /></div>
      <div className="strategy-implementation"><h3>{t('Как реализовать', 'How to execute')}</h3><ol className="strategy-steps">{synergy.implementation.map((step, index) => <li key={step}><span>{index + 1}</span><GameText text={step} /></li>)}</ol></div>
    </article>)}</div>
  </div>;
}
