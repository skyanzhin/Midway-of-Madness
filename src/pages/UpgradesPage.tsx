import { Cog, ExternalLink } from 'lucide-react';
import { EntityIcon } from '../components/EntityIcon';
import { GameText } from '../components/GameText';
import { useGameData } from '../lib/data';
import { useLanguage } from '../lib/language';

export function UpgradesPage() {
  const { data } = useGameData();
  const { t } = useLanguage();
  if (!data) return null;
  const totalCost = data.upgradeBranches.reduce((sum, branch) => sum + branch.nodes.reduce((cost, node) => cost + node.cost, 0), 0);
  return <div className="page upgrades-page">
    <section className="page-intro"><div className="eyebrow"><Cog /> {t('Постоянная мета-прогрессия', 'Permanent meta progression')}</div><h1>{t('Дерево улучшений', 'Upgrade tree')}</h1><p>{t('Все 64 узла режима. Ветки открываются последовательно, а распределение очков можно изменить между забегами.', 'All 64 nodes in the mode. Branches unlock sequentially, and points can be reallocated between runs.')}</p><div className="upgrade-summary"><span><b>8</b> {t('веток', 'branches')}</span><span><b>64</b> {t('узла', 'nodes')}</span><span><b>{totalCost}</b> {t('очков на все дерево', 'points for the full tree')}</span></div></section>
    <div className="upgrade-branches">{data.upgradeBranches.map((branch) => <section className="upgrade-branch" id={branch.id} key={branch.id}><div className="branch-heading"><EntityIcon /><div><h2>{branch.name}</h2><GameText text={branch.description} /></div></div><ol className="upgrade-nodes">{branch.nodes.map((node) => <li key={node.position}><span className="node-position">{node.position}</span><EntityIcon size="small" /><div><b>{node.name}</b><GameText text={node.description} /></div><span className="node-cost"><Cog />{node.cost}</span></li>)}</ol></section>)}</div>
    <aside className="source-panel"><h2>{t('Источники и ограничения', 'Sources and limitations')}</h2><GameText text={data.mode.disclaimer} /><div className="source-links">{data.sources.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>{source.title}<ExternalLink /></a>)}</div></aside>
  </div>;
}
