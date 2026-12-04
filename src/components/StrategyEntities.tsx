import { useGameData } from '../lib/data';
import { Link } from '../lib/router';
import { EntityIcon } from './EntityIcon';

interface StrategyEntitiesProps {
  heroIds: string[];
  souvenirIds: string[];
}

export function StrategyEntities({ heroIds, souvenirIds }: StrategyEntitiesProps) {
  const { data } = useGameData();
  if (!data || (!heroIds.length && !souvenirIds.length)) return null;
  return <div className="strategy-entities">
    {heroIds.map((id) => {
      const hero = data.heroes.find((entry) => entry.id === id);
      return hero ? <Link className="strategy-entity" to={`/hero/${hero.id}`} key={id}><EntityIcon src={hero.icon} size="small" /><span>{hero.name}</span></Link> : null;
    })}
    {souvenirIds.map((id) => {
      const souvenir = data.souvenirs.find((entry) => entry.id === id);
      return souvenir ? <span className="strategy-entity strategy-entity--souvenir" title={souvenir.description} key={id}><EntityIcon src={souvenir.icon} size="small" /><span>{souvenir.name}</span></span> : null;
    })}
  </div>;
}
