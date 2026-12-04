import { Check, ChevronRight, Copy, ExternalLink, FlaskConical, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { buildToText } from '../lib/builds';
import { isInnate } from '../lib/abilities';
import { useGameData } from '../lib/data';
import type { Ability, Augment, Hero, Item, ResolvedBuild, Souvenir } from '../types';
import { EntityIcon } from './EntityIcon';
import { GameText } from './GameText';
import { formatRelicRecipe, RelicRecipe } from './RelicRecipe';
import { InfoModal, type ModalData } from './InfoModal';

function SectionTitle({ number, title, note }: { number: string; title: string; note?: string }) {
  return <div className="build-section-title"><span>{number}</span><div><h2>{title}</h2>{note && <p>{note}</p>}</div></div>;
}

export function BuildView({ hero, build }: { hero: Hero; build: ResolvedBuild }) {
  const { data } = useGameData();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [modal, setModal] = useState<ModalData | null>(null);
  if (!data) return null;

  const openAbility = (ability: Ability) => setModal({
    name: ability.name,
    eyebrow: isInnate(ability) ? 'Врожденная · доступна с 1 уровня, очки не тратятся' : ability.changed ? 'Изменено в режиме' : 'Способность героя',
    icon: ability.icon,
    description: ability.description,
    content: <div className="modal-details">
      {ability.modeText && <div className="mode-change"><b>В режиме</b><GameText text={ability.modeText} /></div>}
      {Object.keys(ability.values).length > 0 && <dl className="value-list">{Object.entries(ability.values).map(([key, value]) => <div key={key}><dt>{key}</dt><dd><GameText text={value} /></dd></div>)}</dl>}
      {ability.notes.length > 0 && <ul className="modal-list">{ability.notes.map((note) => <li key={note}><GameText text={note} /></li>)}</ul>}
    </div>,
  });
  const openAugment = (augment: Augment) => setModal({
    name: augment.name,
    eyebrow: 'Примочка способности',
    icon: augment.icon,
    content: <div className="augment-levels">{augment.values.map((value, index) => <div key={index}><span>Уровень {index + 1}</span><b><GameText text={value} /></b></div>)}</div>,
  });
  const openItem = (item: Item) => setModal({
    name: item.name,
    eyebrow: item.kind === 'relic' ? 'Реликвия' : 'Предмет',
    icon: item.icon,
    description: item.description,
    content: <div className="modal-details">
      {item.stats.length > 0 && <ul className="stat-list">{item.stats.map((stat) => <li key={stat}><GameText text={stat} /></li>)}</ul>}
      {item.cost && <p className="modal-cost">Стоимость: <GameText text={`${item.cost} золота`} /></p>}
      {item.recipe && <div className="recipe"><b>Рецепт</b><GameText text={formatRelicRecipe(item.recipe)} /></div>}
    </div>,
  });
  const openSouvenir = (souvenir: Souvenir) => setModal({
    name: souvenir.name,
    eyebrow: 'Сувенир',
    icon: souvenir.icon,
    description: souvenir.description,
  });

  async function copyBuild() {
    try {
      await navigator.clipboard.writeText(buildToText(hero, build, data!));
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopyError(true);
    }
  }

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="build-layout">
      <aside className="build-nav">
        <span>Содержание билда</span>
        <button type="button" className="build-nav-link" onClick={() => scrollToSection('build-start')}>Сувенир</button><button type="button" className="build-nav-link" onClick={() => scrollToSection('build-skills')}>Способности</button><button type="button" className="build-nav-link" onClick={() => scrollToSection('build-augments')}>Примочки</button><button type="button" className="build-nav-link" onClick={() => scrollToSection('build-next')}>Следующие сувениры</button><button type="button" className="build-nav-link" onClick={() => scrollToSection('build-items')}>Предметы</button><button type="button" className="build-nav-link" onClick={() => scrollToSection('build-guide')}>Порядок действий</button><button type="button" className="build-nav-link" onClick={() => scrollToSection('build-cogs')}>Шестеренки</button>
        <button className="button button--secondary button--full" onClick={copyBuild}>{copied ? <Check /> : <Copy />} {copied ? 'Билд скопирован' : 'Скопировать билд'}</button>
        {copyError && <small className="error-text">Не удалось получить доступ к буферу обмена.</small>}
      </aside>
      <div className="build-content">
        <section className="build-overview">
          <div className="build-badges"><span className={build.quality === 'curated' ? 'quality quality--curated' : 'quality'}>{build.quality === 'curated' ? <ShieldCheck /> : <FlaskConical />}{build.quality === 'curated' ? 'Рекомендованная основа' : 'Адаптация по механике'}</span><span className="quality"><Sparkles />{hero.primaryAttribute}</span></div>
          <h1>{build.name}</h1>
          <GameText text={build.summary} className="build-summary" />
          <p className="build-adaptation"><GameText text={build.notes} /></p>
        </section>

        <section id="build-start" className="build-section starting-section">
          <SectionTitle number="01" title="Стартовый сувенир" note="Выбирается бесплатно в «Парадной» до первого раунда" />
          <button className="starting-souvenir" onClick={() => openSouvenir(build.startingSouvenir)}>
            <EntityIcon src={build.startingSouvenir.icon} size="large" />
            <span><b>{build.startingSouvenir.name}</b><GameText text={build.startingSouvenir.description} /></span><ChevronRight />
          </button>
          {build.startingSouvenir.augments.length > 0 && <div className="souvenir-augments"><h3>Примочки именно этого сувенира</h3><div className="compact-augment-grid">{build.startingSouvenir.augments.map((augment) => <div className="compact-augment" key={augment.stat}><EntityIcon src={build.startingSouvenir.icon} size="small" /><span>{augment.stat}</span><b>{augment.values.map((value) => <GameText text={value} key={value} />).reduce((previous, current) => <>{previous} / {current}</>)}</b></div>)}</div></div>}
        </section>

        <section id="build-skills" className="build-section">
          <SectionTitle number="02" title="Порядок способностей" note="Базовый порядок; связанные с сувениром навыки отмечены" />
          <div className="skill-order">{build.skillOrder.map((step, index) => {
            const ability = hero.abilities.find((entry) => entry.id === step.abilityId);
            if (!ability) return null;
            const focused = build.focusAbilityIds.includes(ability.id);
            return <button className={focused ? 'skill-step is-focused' : 'skill-step'} key={`${step.abilityId}-${index}`} onClick={() => openAbility(ability)}><span className="skill-index">{index + 1}</span><EntityIcon src={ability.icon} /><span><b>{ability.name}{focused && <i>Синергия</i>}</b><GameText text={step.description} /></span><ChevronRight /></button>;
          })}</div>
        </section>

        <section id="build-augments" className="build-section">
          <SectionTitle number="03" title="Приоритет примочек" note="№1 — самый приоритетный. Двигайся сверху вниз; примочки сувенира перечислены отдельно выше" />
          <div className="augment-list">{build.augmentPriority.map((priority, index) => {
            const augment = hero.augments.find((entry) => entry.id === priority.augmentId);
            if (!augment) return null;
            return <button className="augment-card" key={priority.augmentId} onClick={() => openAugment(augment)}><span className="augment-priority-number">{index + 1}</span><EntityIcon src={augment.icon} /><span className="augment-main"><b>{augment.name}</b><GameText text={priority.reason} /></span><span className="augment-values">{augment.values.map((value, index) => <span key={`${value}-${index}`}><small>{index + 1}</small><GameText text={value} /></span>)}</span></button>;
          })}</div>
        </section>

        <section id="build-next" className="build-section">
          <SectionTitle number="04" title="Следующие сувениры" note="Добираем под ту же механику, а не первый попавшийся эффект" />
          <div className="next-souvenir-grid">{build.recommendedSouvenirs.filter((id) => id !== build.startingSouvenir.id).map((id) => {
            const souvenir = data.souvenirs.find((entry) => entry.id === id);
            return souvenir ? <button className="next-souvenir-card" key={id} onClick={() => openSouvenir(souvenir)}><EntityIcon src={souvenir.icon} size="small" /><span><b>{souvenir.name}</b><GameText text={souvenir.description} /></span><ChevronRight /></button> : null;
          })}</div>
        </section>

        <section id="build-items" className="build-section">
          <SectionTitle number="05" title="Предметы и реликвии" note="Сначала компоненты, затем основа и поздние покупки" />
          {(['start', 'mid', 'late'] as const).map((stage) => {
            const priorities = build.itemPriority.filter((priority) => (priority.stage || 'mid') === stage);
            if (!priorities.length) return null;
            return <div className="item-stage" key={stage}><h3 className="item-stage-title">{stage === 'start' ? 'Старт и компоненты' : stage === 'mid' ? 'Основные покупки' : 'Поздний этап'}</h3><div className="item-priority-list">{priorities.map((priority) => {
              const item = data.items.find((entry) => entry.id === priority.itemId);
              if (!item) return null;
              return <button className={priority.tier === 'Мимо' ? 'item-priority is-avoid' : 'item-priority'} key={priority.itemId} onClick={() => openItem(item)}><span className={`item-tier tier--${priority.tier}`}>{priority.tier}</span><EntityIcon src={item.icon} /><span className="item-description"><b>{item.name}</b><small>{priority.purchaseNote}</small><GameText text={priority.reason} />{item.kind === 'relic' && <RelicRecipe recipe={item.recipe} />}</span><ChevronRight /></button>;
            })}</div></div>;
          })}
          {build.relicPriority.length > 0 && <><h3 className="subsection-title">Реликвии по приоритету</h3><div className="relic-grid">{build.relicPriority.map((priority) => {
            const item = data.items.find((entry) => entry.id === priority.itemId);
            if (!item) return null;
            return <button className="relic-card" key={priority.itemId} onClick={() => openItem(item)}><EntityIcon src={item.icon} /><span className="relic-card-content"><b>{item.name}</b><GameText text={priority.reason} />{item.cost !== null && <small className="relic-card-cost">Стоимость: <GameText text={`${item.cost} золота`} /></small>}<RelicRecipe recipe={item.recipe} /></span></button>;
          })}</div></>}
          {build.situationalItems.length > 0 && <div className="situational"><h3 className="subsection-title">По ситуации</h3><div className="entity-chip-grid">{build.situationalItems.map((id) => {
            const item = data.items.find((entry) => entry.id === id);
            return item ? <button className="entity-chip" key={id} onClick={() => openItem(item)}><EntityIcon src={item.icon} size="small" /><span>{item.name}</span></button> : null;
          })}</div></div>}
        </section>

        {build.gameplay && build.gameplay.length > 0 && <section id="build-guide" className="build-section">
          <SectionTitle number="06" title="Порядок действий" note="Как развивать ветку от первой комнаты до босса" />
          <ol className="gameplay-list">{build.gameplay.map((step, index) => <li key={index}><span className="gameplay-number">{index + 1}</span><GameText text={step} /></li>)}</ol>
        </section>}

        <section id="build-cogs" className="build-section">
          <SectionTitle number="07" title="Улучшения за шестеренки" note="Узлы ветки открываются последовательно" />
          <div className="cog-build-list">{build.cogUpgrades.map((upgrade) => <div className="cog-build-row" key={upgrade.points}><EntityIcon size="medium" /><span className="cog-points"><b>{upgrade.points}</b><small>очков</small></span><span><GameText text={upgrade.recommendation} /><small>{upgrade.gears} шестеренок суммарно</small></span></div>)}</div>
        </section>

        <section className="build-section compendium-section">
          <SectionTitle number="08" title="Все способности и таланты" note="Данные именно версии «Балагана безумия»" />
          <details className="compendium-details"><summary>Показать {hero.abilities.length} способностей <ChevronRight /></summary><div className="ability-catalog">{hero.abilities.map((ability) => <button key={ability.id} onClick={() => openAbility(ability)}><EntityIcon src={ability.icon} /><span><b>{ability.name}</b><small>{isInnate(ability) ? 'Врожденная · с 1 уровня' : ability.changed ? 'Изменено в режиме' : 'Как в обычной Dota 2'}</small></span><ChevronRight /></button>)}</div></details>
          <details className="compendium-details"><summary>Дерево талантов <ChevronRight /></summary><div className="talent-tree">{[...hero.talents].reverse().map((talent) => <div className="talent-row" key={talent.level}><TalentSide text={talent.left} hero={hero} onAbility={openAbility} /><b>{talent.level}</b><TalentSide text={talent.right} hero={hero} onAbility={openAbility} /></div>)}</div></details>
          <a className="source-link" href={hero.sourceUrl} target="_blank" rel="noreferrer">Официальная страница события <ExternalLink /></a>
        </section>
      </div>
      <InfoModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}

function TalentSide({ text, hero, onAbility }: { text: string; hero: Hero; onAbility: (ability: Ability) => void }) {
  const ability = hero.abilities.find((entry) => text.toLowerCase().includes(entry.name.toLowerCase()));
  const content = <><EntityIcon src={ability?.icon || hero.icon} size="small" /><GameText text={text} /></>;
  return ability ? <button onClick={() => onAbility(ability)}>{content}</button> : <span>{content}</span>;
}
