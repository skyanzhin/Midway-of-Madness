import { Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GameText } from '../components/GameText';
import { StrategyEntities } from '../components/StrategyEntities';
import { useGameData } from '../lib/data';

const TEAM_FILTERS = [
  { value: 0, label: 'Все составы' },
  { value: 2, label: '2 героя' },
  { value: 3, label: '3 героя' },
  { value: 4, label: '4 героя' },
];

export function SynergiesPage() {
  const { data } = useGameData();
  const [teamSize, setTeamSize] = useState(0);
  const synergies = useMemo(() => data?.synergies.filter((synergy) => !teamSize || synergy.heroIds.length === teamSize) || [], [data, teamSize]);
  if (!data) return null;
  return <div className="page strategy-page">
    <section className="page-intro">
      <div className="eyebrow"><Users size={15} /> Командные механики</div>
      <h1>Связки героев</h1>
      <p>Готовые взаимодействия для групп от двух до четырех человек: почему состав работает и как действовать на арене.</p>
    </section>
    <div className="filter-chips strategy-filters" aria-label="Число героев в связке">
      {TEAM_FILTERS.map((filter) => <button className={teamSize === filter.value ? 'chip is-active' : 'chip'} onClick={() => setTeamSize(filter.value)} key={filter.value}>{filter.label}</button>)}
    </div>
    <div className="strategy-grid">
      {synergies.map((synergy) => <article className="strategy-card" key={synergy.id}>
        <div className="strategy-card-heading"><span className="team-size-badge">{synergy.heroIds.length} героя</span><h2>{synergy.name}</h2></div>
        <StrategyEntities heroIds={synergy.heroIds} souvenirIds={synergy.souvenirIds} />
        <div className="strategy-explanation"><h3>Суть связки</h3><GameText text={synergy.essence} /></div>
        <div className="strategy-explanation"><h3>В чем сила</h3><GameText text={synergy.strength} /></div>
        <div className="strategy-implementation"><h3>Как реализовать</h3><ol className="strategy-steps">{synergy.implementation.map((step, index) => <li key={step}><span>{index + 1}</span><GameText text={step} /></li>)}</ol></div>
      </article>)}
    </div>
  </div>;
}
