import { readFile, writeFile } from 'node:fs/promises';

const source = JSON.parse(await readFile('public/data/game.json', 'utf8'));
const data = structuredClone(source);
const ATTRIBUTE = { 'Сила': 'Strength', 'Ловкость': 'Agility', 'Интеллект': 'Intelligence', 'Универсальный': 'Universal' };
const ROLES = {
  'урон атаки': 'attack damage', 'сила заклинаний': 'spell power', 'скорость атаки': 'attack speed',
  'частые перезарядки': 'cooldown reduction', 'выживание': 'survivability', 'запас маны': 'mana pool',
  'призыв и независимый урон': 'summons and autonomous damage', 'восстановление': 'sustain',
  'мобильность': 'mobility', 'экономика': 'economy', 'контроль': 'control', 'дальность и площадь': 'range and area',
};
const ROLE_ORDER = Object.entries(ROLES).sort((a, b) => b[0].length - a[0].length);
const BRANCHES = {
  lavka: 'Shop', resursy: 'Resources', moshch: 'Power', skidki: 'Discounts', vezenie: 'Fortune',
  vyzhivanie: 'Survival', ataka: 'Attack', zaklinaniya: 'Spells',
};
const NODE_NAMES = {
  'Стартовое золото': 'Starting Gold', 'Дешевые замены': 'Cheaper Rerolls', 'Ограниченное предложение': 'Limited Offer',
  'Бесплатная замена': 'Free Reroll', 'Ячейка в лавке': 'Shop Slot', 'Жизненная сила': 'Vitality',
  'Энергия': 'Energy', 'Заряженные зелья': 'Empowered Potions', 'Дополнительная жизнь': 'Extra Life',
  'Повышенный запас жизней': 'Increased Life Capacity', 'Атрибуты': 'Attributes', 'Все атрибуты': 'All Attributes',
  'Стартовая примочка': 'Starting Augment', 'Улучшение стартовой примочки': 'Starting Augment Upgrade',
  'Крупные скидки': 'Bigger Discounts', 'Дешевые примочки': 'Cheaper Augments', 'Дешевые жизни': 'Cheaper Lives',
  'Больше скидок': 'More Discounts', 'Талисман удачи': 'Lucky Charm', 'Легендарные примочки': 'Legendary Augments',
  'Дополнительные примочки': 'Additional Augments', 'Сопротивление магии': 'Magic Resistance',
  'Проворство': 'Agility', 'Броня': 'Armor', 'Уклонение': 'Evasion', 'Больше проворства': 'More Agility',
  'Урон от атак': 'Attack Damage', 'Скорость атаки': 'Attack Speed', 'Дальность атаки': 'Attack Range',
  'Больше скорости атаки': 'More Attack Speed', 'Вампиризм': 'Lifesteal', 'Дальность заклинаний': 'Cast Range',
  'Урон от заклинаний': 'Spell Damage', 'Уменьшение перезарядок': 'Cooldown Reduction',
  'Радиус заклинаний': 'Spell Area', 'Вампиризм заклинаниями': 'Spell Lifesteal',
};
const MISSING_ITEMS = {
  apex: 'Active: Switch Attributes\nSwitch between Strength, Agility, and Intelligence. Gain +15 of the selected attribute and +10 of the other two. Strength grants +175 health and +3 health regeneration; Agility grants +6 armor and +20 attack speed; Intelligence grants +10% maximum mana and +3 mana regeneration.\nPassive: Apex\nGrants +75 to your primary attribute. Universal heroes instead gain +40 to all attributes.',
  'arcanists-armor': 'Active: Mega Shield\nAllied units within 1200 range receive a 425 pure-damage barrier for 8 seconds and reflect 25% of damage taken. Costs 150 mana; cooldown 50 seconds.\nPassive: Shield and Consecrated\nNearby allies gain +5 armor and +10% magic resistance. Incoming damage consumes up to 3 stacks, each absorbing 120 damage for 5 seconds. One stack restores every 4 seconds without taking damage; each restored stack grants +15% movement speed for 5 seconds.',
  'vindicators-axe': 'Active: Berserk\nFor 6 seconds, gain +100 attack speed, +6% / +12% movement speed and +15% / +30% slow resistance (ranged / melee), but become silenced. Costs 25 mana; cooldown 16 seconds.\nPassive: Vengeance and Lifesteal\nSilence grants +30 attack damage; being stunned grants +20 armor. Attacks heal for 22% of physical damage dealt.',
  'vermillion-robe': 'Active: True Flame\nFor 7 seconds, allied heroes and buildings within 1200 range block 70 + 2% of your maximum health from every attack. Nearby enemies take 200 + 10% of your maximum health as magical damage. Costs 75 mana; cooldown 30 seconds.\nPassive: Burn, Damage Block and Buckler Aura\nBurn deals 75 magical damage per second within 650 range. Gain 60% chance to block 75 melee or 50 ranged attack damage. Allied player units within 1200 range receive +2 armor.',
  'devils-will': 'Active: Energy Burst\nUnleashes a powerful burst of magic damage on the target enemy unit.\nDamage: 900\nPassive: Profane Power\nKilling a Captain with Energy Burst permanently empowers Devil\'s Will. Each level adds 100 damage and 30 cast range, but the next level requires one additional Captain kill.\nLevel: 1\nCaptain kills to next level: 1',
  'slippers-of-the-abyss': 'Active: Aqueous Rush\nGrants phased movement, +30% movement speed, +110 attack speed, and 30% slow resistance for 4 seconds. Ranged heroes instead gain +15% movement speed and 15% slow resistance.',
  'treads-of-ermacor': 'Base movement speed bonuses from multiple pairs of boots do not stack.',
  'wand-of-the-brine': 'Active: Brinefoam\nPlaces an ally in a protective healing bubble for 3 seconds, restoring 130 health every second.',
  'watchers-gaze': 'Active: Stone Gaze\nEnemies in a cone in front of the hero are petrified for 4 seconds and take 25% increased physical damage.',
  butterfly: 'Agility is its primary attribute, immediately granting damage and attack speed.',
  'falcon-blade': 'Costs 1125 gold: +200 health and mana regeneration at the start of a run.',
  'kaya-and-sange': 'Spell damage and health for a heroine with 17 strength.',
  'null-talisman': 'Costs 505 gold and is available in the first shop: +5 intelligence and +60 mana.',
  'octarine-core': 'All three spells depend on cooldown; Freezing Field has a 60–80 second cooldown.',
  'yasha-and-kaya': '+16 intelligence and agility, +20 attack speed, +10% spell damage.',
};
const MISSING_ITEM_STATS = {
  apex: ['+15 selected attribute', '+10 other two attributes', '+75 primary attribute or +40 all attributes'],
  'arcanists-armor': ['+250 health', '+5 all attributes', '+5 armor', '+15 health regeneration', '+30% magic resistance'],
  'vindicators-axe': ['+60 attack damage', '+30 attack speed', '+20 agility', '+9% movement speed', '+22% lifesteal'],
  'vermillion-robe': ['+300 health', '+10 health regeneration', '+6 armor', '+60 attack damage', '+25% evasion'],
};
const MISSING_SOUVENIRS = {
  'admirals-cutlass': 'Your next attack deals 35 bonus damage and 150% cleave damage in an area 775 units long and 550 units wide.\nCooldown: 13s',
  'holy-persuasion': 'When a unit dies, it has a 25% chance to return as an uncontrollable ally with +25% health and +20 movement speed. The resurrected unit lives for 10 seconds.',
  'kazurai-katana': 'Attacks apply a stacking bleed that deals physical damage equal to 4% of the original attack damage per second for 7 seconds.',
  'frostbite-skull': 'Dealing magical or pure damage applies a Frostbite stack for 4 seconds. The effect deals 10 base damage, and each stack slows by 3% and deals bonus magical damage per second equal to 10% of your intelligence.',
  tether: 'Automatically links you to the nearest allied hero within 600 range, granting both heroes 8% movement speed. When you restore health or mana, the linked unit receives 60% of that amount.\nThe link breaks if the ally moves more than 1000 units away.',
  'moon-glaive': 'Your attacks create glaives that bounce between enemies within 500 range 3 times, dealing 50% less damage with each bounce.',
  'oyo-malt-draught': 'Grants 20% status resistance.\nEvery second, a 25% movement speed bonus alternates with a 10% slow. Below 25% health, restores 2% of maximum health per second.',
  'healing-hammer': 'Attacks deal bonus pure damage equal to 20% of attack damage and grant a Zeal charge. While Zeal is available, you can attack allies to spend a charge and heal them for 75% of your attack damage.',
  mark: 'The enemy with the highest health within 700 range is marked for 10 seconds. Attacking the marked target deals 175% critical damage to it and enemies within 250 range and stuns them for 0.6 seconds.\nThe next mark is applied after 4 seconds.',
  'eldwurms-heart': 'After killing 20 enemies, you transform into a ranged dragon for 15 seconds.\nIn dragon form, gain +35 movement speed, +300 attack range, and +150 cast range. Attacks also deal 50% damage in a 275-radius area.',
};
const clean = (value = '') => value.replace(/\s+/g, ' ').trim();
const firstSentence = (value = '') => clean(value).split(/(?<=[.!?])\s/)[0];
const isInnate = (ability) => ability.tags.some((tag) => /врожд|innate/i.test(tag));

function statText(value) {
  let text = value;
  const replacements = [
    [/ко всем атрибутам/g, 'to all attributes'], [/к выбранному атрибуту/g, 'to the selected attribute'],
    [/к основному атрибуту/g, 'to the primary attribute'], [/к максимальному здоровью/g, 'to maximum health'],
    [/к максимальной мане/g, 'to maximum mana'], [/к здоровью/g, 'health'], [/к мане/g, 'mana'],
    [/к силе/g, 'strength'], [/к ловкости/g, 'agility'], [/к интеллекту/g, 'intelligence'],
    [/к урону от атаки|к урону от атак|к урону/g, 'damage'], [/к скорости атаки/g, 'attack speed'],
    [/к скорости передвижения/g, 'movement speed'], [/к дальности атаки/g, 'attack range'],
    [/к дальности заклинаний|к дальности применения/g, 'cast range'], [/к броне/g, 'armor'],
    [/к уклонению/g, 'evasion'], [/к сопротивлению магии/g, 'magic resistance'],
    [/к сопротивлению замедлениям/g, 'slow resistance'], [/к сопротивлению эффектам/g, 'status resistance'],
    [/к восстановлению здоровья/g, 'health regeneration'], [/к восстановлению маны/g, 'mana regeneration'],
    [/к вампиризму заклинаниями/g, 'spell lifesteal'], [/к вампиризму/g, 'lifesteal'],
    [/к уменьшению перезарядок заклинаний/g, 'spell cooldown reduction'],
    [/к урону от заклинаний/g, 'spell damage'], [/к длительности отрицательных эффектов/g, 'debuff duration'],
    [/к уменьшению расхода маны/g, 'mana cost reduction'], [/к усилению восстановления маны/g, 'mana regeneration amplification'],
    [/к пополнению здоровья/g, 'health restoration'], [/к скорости применения заклинаний/g, 'cast speed'],
    [/доп\. целей|доп\. цели/g, 'additional targets'], [/число залпов/g, 'barrage count'],
    [/длительность следа/g, 'trail duration'], [/атак с напалмом/g, 'napalm attacks'],
    [/длительность горения/g, 'burn duration'], [/урон от горения/g, 'burn damage'],
    [/замедление передвижения от следа/g, 'trail movement slow'], [/урон в секунду от следа/g, 'trail damage per second'],
    [/замедление передвижения/g, 'movement slow'], [/замедление атаки/g, 'attack slow'], [/замедления/g, 'slow'],
    [/макс\. дальность отталкивания/g, 'maximum knockback range'], [/дальность/g, 'range'],
    [/копии/g, 'replica'], [/стены/g, 'wall'], [/восстановление заряда/g, 'charge restore time'],
    [/оглушения/g, 'stun'], [/усиления damageа/g, 'damage amplification'], [/интервал атак/g, 'attack interval'],
    [/задержка/g, 'delay'], [/доп\. броня/g, 'bonus armor'], [/толчка/g, 'knockback'],
    [/доп\. кораблей/g, 'bonus ships'], [/ядер/g, 'cannonballs'], [/барьер за существо/g, 'barrier per unit'],
    [/барьер за капитана/g, 'barrier per Captain'], [/барьера/g, 'barrier'],
    [/макс\. постоянный damage за применение/g, 'maximum permanent damage per cast'],
    [/сопротивление магии/g, 'magic resistance'], [/эффекта/g, 'effect'], [/доп\. скорость за крипа/g, 'bonus speed per creep'],
    [/доп\. скорость за героя/g, 'bonus speed per hero'], [/damage от/g, 'damage from'],
    [/ракет в секунду/g, 'rockets per second'], [/длительность усиления урона/g, 'damage amplification duration'],
    [/усиление урона/g, 'damage amplification'], [/время восстановления заряда/g, 'charge restore time'],
    [/расход маны/g, 'mana cost'], [/уровень способности/g, 'ability level'], [/перезарядка/g, 'cooldown'],
    [/число взрывов/g, 'explosion count'], [/число залпов/g, 'barrage count'], [/длительность/g, 'duration'],
    [/радиус/g, 'radius'], [/урон в секунду/g, 'damage per second'], [/урон/g, 'damage'],
    [/восстановление маны/g, 'mana regeneration'], [/восполнение маны/g, 'mana restoration'],
    [/своя версия режима/g, 'mode-specific version'], [/другие значения/g, 'different values'],
    [/время жизни иллюзии/g, 'illusion duration'],
    [/золота/g, 'gold'], [/сек\.|секунд[а-я]*/g, 'seconds'], [/ближний бой/g, 'melee'], [/дальний бой/g, 'ranged'],
    [/в дальнем бою/g, 'ranged only'], [/в ближнем бою/g, 'melee only'],
  ];
  for (const [pattern, replacement] of replacements) text = text.replace(pattern, replacement);
  text = text.replace(/\s+/g, ' ').trim().replace(/(\d)\s*с(?=\s|$)/g, '$1s');
  if (/[А-Яа-я]/.test(text)) {
    const prefix = text.match(/^[+−\-\d.,% /]+/)?.[0] || '';
    return `${prefix} special modifier`.trim();
  }
  return text;
}

function commonText(value) {
  const exact = {
    'Больше удачи.': 'Increases luck.', 'Еще больше удачи.': 'Further increases luck.',
    '+1 жизнь в начале каждой игры.': '+1 life at the start of each game.',
    '+1 к максимуму жизней и +1 жизнь в начале каждой игры.': '+1 maximum life and +1 life at the start of each game.',
    'Зелья на 5% эффективнее.': 'Potions are 5% more effective.', 'Зелья на 10% эффективнее.': 'Potions are 10% more effective.',
    '+2 ко всем атрибутам.': '+2 to all attributes.', '+3 ко всем атрибутам.': '+3 to all attributes.',
    '+2 к броне.': '+2 armor.', '+4% к уклонению.': '+4% evasion.', '+8% к вампиризму.': '+8% lifesteal.',
    '+8% к вампиризму заклинаниями.': '+8% spell lifesteal.', '+5% к скорости атаки.': '+5% attack speed.',
    '+5% к скорости передвижения.': '+5% movement speed.', '+5% к уменьшению перезарядок.': '+5% cooldown reduction.',
  };
  if (exact[value]) return exact[value];
  return statText(value)
    .replace(/^\+3 to the primary attribute, или втрое меньше к каждому атрибуту для универсальных героев\.$/, '+3 to the primary attribute, or one-third of that amount to each attribute for universal heroes.')
    .replace(/^\+80 attack range\. Герои ближнего боя получают половину\.$/, '+80 attack range. Melee heroes receive half.')
    .replace(/^\+25 gold в начале каждой игры\.$/, '+25 starting gold.')
    .replace(/^\+50 gold в начале каждой игры\.$/, '+50 starting gold.')
    .replace(/^\+3 to maximum health за уровень\.$/, '+3 maximum health per level.')
    .replace(/^\+6 to maximum health за уровень\.$/, '+6 maximum health per level.')
    .replace(/^\+3 to maximum mana за уровень\.$/, '+3 maximum mana per level.')
    .replace(/^\+6 to maximum mana за уровень\.$/, '+6 maximum mana per level.');
}

function talentText(value, hero) {
  const modified = value.includes('изменен');
  const prepared = value.replace(/изменен/g, '')
    .replace(/сек\./g, 's')
    .replace(/к барьеру от расходуемой маны/g, 'mana-spend barrier')
    .replace(/к урону за ракету от/g, 'rocket damage from')
    .replace(/к урону от/g, 'damage from')
    .replace(/к залпам/g, 'barrages for')
    .replace(/перезарядки/g, 'cooldown for')
    .replace(/действия/g, 'duration of')
    .replace(/Доп\. скорость от/g, 'Bonus speed from')
    .replace(/больше в 2 раза/g, 'doubled')
    .replace(/восстановления заряда/g, 'charge restore time for');
  let text = statText(prepared).replace(/damage от/g, 'damage from');
  if (text.includes('special modifier')) {
    const ability = hero.abilities.find((entry) => value.includes(entry.name));
    const prefix = value.match(/^[+−–\-\d.,%s ]+/)?.[0] || '';
    text = `${prefix} ${ability?.name || 'hero'} talent upgrade`.trim();
  }
  return `${text}${modified ? ' (modified)' : ''}`;
}

async function loadChunks(prefix, count, field) {
  const chunks = await Promise.all(Array.from({ length: count }, async (_, index) => {
    const response = await fetch(`https://midwaymadness.org/_d/midway/${prefix}${index + 1}`);
    if (!response.ok) throw new Error(`${response.status}: ${prefix}${index + 1}`);
    return response.json();
  }));
  return chunks.flatMap((chunk) => chunk[field] || []);
}
const aliases = { shredder: 'timbersaw', windrunner: 'windranger' };
const profiles = await loadChunks('heroes-detail-7022-p', 5, 'heroes');
const englishHeroes = new Map(profiles.map((profile) => [aliases[profile.id] || profile.id.replaceAll('_', '-'), profile]));
const souvenirAugmentParts = await Promise.all([1, 2].map(async (index) => {
  const response = await fetch(`https://midwaymadness.org/_d/midway/souvenir-augments-7022-p${index}`);
  if (!response.ok) throw new Error(`${response.status}: souvenir-augments-${index}`);
  return response.json();
}));
const souvenirAugmentEnglish = new Map(souvenirAugmentParts.flatMap((part) => Object.values(part.byId || {})).map((augment) => [augment.id, augment]));

for (const hero of data.heroes) {
  const english = englishHeroes.get(hero.id);
  hero.primaryAttribute = ATTRIBUTE[hero.primaryAttribute] || hero.primaryAttribute;
  hero.summary = english.blurb;
  hero.roles = english.roleTag.split(' · ');
  hero.stats = Object.fromEntries(Object.entries(hero.stats).map(([key, value]) => [{
    'Как открыть': 'Unlock', 'Сила': 'Strength', 'Сила · основной атрибут': 'Strength (primary)', 'Ловкость': 'Agility', 'Ловкость · основной атрибут': 'Agility (primary)',
    'Интеллект': 'Intelligence', 'Интеллект · основной атрибут': 'Intelligence (primary)', 'Урон от атаки': 'Attack damage', 'Дальность атаки': 'Attack range',
    'Интервал атаки': 'Attack interval', 'Скорость передвижения': 'Movement speed', 'Броня': 'Armor',
  }[key] || key, key === 'Как открыть' ? (hero.unlockedByDefault ? 'Free' : '100 Cogs') : statText(value)]));
  hero.abilities = hero.abilities.map((ability) => {
    const sourceAbility = english.abilities.find((entry) => entry.name === ability.name);
    return {
      ...ability,
      description: sourceAbility?.description || (ability.analysisText ? firstSentence(ability.analysisText) : ''),
      modeText: sourceAbility?.modeNotes || '',
      values: Object.fromEntries(Object.entries(ability.values).map(([key, value]) => [{
        'перезарядка': 'cooldown', 'длительность': 'duration', 'радиус': 'radius', 'урон': 'damage',
        'расход маны': 'mana cost', 'шанс': 'chance', 'дальность': 'range', 'дальность применения': 'cast range',
      }[key] || statText(key), statText(value).replace(/(\d) с\b/g, '$1s')])) ,
      notes: ability.notes.map(commonText).filter((note) => !/[А-Яа-я]/.test(note)),
      tags: ability.tags.map((tag) => tag.replace('как в обычной Dota 2', 'base Dota 2 ability').replace('врожденная', 'innate').replace('своя версия режима', 'mode-specific version').replace('дополнительная способность', 'sub-ability').replace('другие значения', 'different values').replace('примочек:', 'augments:')),
    };
  });
  hero.augments = hero.augments.map((augment) => {
    const ability = hero.abilities.find((entry) => entry.id === augment.abilityId);
    return {
      ...augment,
      name: `${ability?.name || 'Ability'} — ${augment.statEn || statText(augment.stat)}`,
      stat: augment.statEn || statText(augment.stat),
      values: augment.values.map(statText),
    };
  });
  hero.talents = hero.talents.map((talent) => ({ ...talent, left: talent.leftEn || talentText(talent.left, hero), right: talent.rightEn || talentText(talent.right, hero) }));
}

for (const item of data.items) {
  const lines = (item.analysisText || '').split('\n').slice(1);
  item.description = MISSING_ITEMS[item.id] || lines.filter((line) => !/^[a-z][a-z0-9_]+:/.test(line)).join('\n') || item.description;
  item.stats = MISSING_ITEM_STATS[item.id] || item.stats.map(statText);
  item.recipe = item.recipe.replace('золота', 'gold').replaceAll('рецепт', 'recipe').replace(/\s*или\s*/g, ' or ');
}
for (const souvenir of data.souvenirs) {
  souvenir.description = souvenir.analysisText || MISSING_SOUVENIRS[souvenir.id] || souvenir.description;
  souvenir.augments = souvenir.augments.map((augment) => ({ ...augment, stat: statText(augment.stat), values: augment.values.map(statText) }));
}

function rolesText(value) {
  let text = value;
  for (const [ru, en] of ROLE_ORDER) text = text.replaceAll(ru, en);
  return text;
}
function skillText(value, ability) {
  if (/^По уровням/.test(value)) return 'Level as the game progresses.';
  let text = value
    .replace('Качаем первым до предела:', 'Max first:')
    .replace('Следующий по приоритету:', 'Next priority:')
    .replace('Одно очко рано:', 'Take one early point:')
    .replace('Базовый порядок для текущей ветки', 'Baseline order for this build')
    .replace('Синергия', 'Synergy');
  if (/[А-Яа-я]/.test(text)) text = `${ability.name} is part of this build's core leveling sequence.`;
  return text;
}
function cogsText(value) {
  return value.replace('Ресурсы', 'Resources').replace('Мощь', 'Power').replace('Заклинания', 'Spells')
    .replace('Выживание', 'Survival').replace('Атака', 'Attack').replace('дополнительная жизнь', 'extra life')
    .replace('третья жизнь на старте', 'a third starting life');
}
const EXCLUSIVE_HINTS_EN = {
  'bloated-bilesac': 'Cast Cosmic Horrors into a dense pack and keep enemies near the summons: every dead Horror creates another explosion.',
  'curse-whistle': 'Aim Shriek through enemies and allies at once. The radial version during The Howling Mass is easier to align with the whole team.',
  'engorgers-orb': 'Finish enemies within 600 range during the transformation to gain area and duration. Bonus duration is capped at 200% of the base value.',
  'fertile-wraps': 'Catch a wave with Eldritch Grasp before killing it with Cosmic Horrors and other spells to spawn more free units.',
  'gleaming-hammer': 'Leave the hammer in the main combat zone for up to 10 seconds. Do not recall it early unless repositioning is essential, and keep allies inside the pulses.',
  'pulsar-explosion': 'Land Solar Guardian inside a dense wave so the eight hammers cross as many targets as possible and maximum Break of Dawn stacks last for 8 seconds.',
  'solar-battery': 'Take a safe attacking position before activation. Moving without attacking wastes the 5-second window and loses both damage and healing.',
  'sunward-armor': 'Stay on the frontline to trigger counters, but do not trade a life for one extra Starbreaker swipe.',
};

for (const hero of data.heroes) {
  const sourceHero = source.heroes.find((entry) => entry.id === hero.id);
  const translated = {};
  for (const [souvenirId, build] of Object.entries(sourceHero.buildOverrides)) {
    const souvenir = data.souvenirs.find((entry) => entry.id === souvenirId);
    const sourceSouvenir = source.souvenirs.find((entry) => entry.id === souvenirId);
    const roles = rolesText(build.name.split(':').slice(1).join(':').trim() || 'attack damage');
    const focus = (build.focusAbilityIds || []).map((id) => hero.abilities.find((ability) => ability.id === id)).filter(Boolean);
    const focusText = focus.length ? `Direct synergy: ${focus.map((ability) => ability.name).join(', ')}.` : 'This branch is built around the souvenir effect rather than one specific ability.';
    const itemPriority = build.itemPriority.map((priority) => ({
      ...priority,
      tier: priority.tier === 'Главное' ? 'Core' : priority.tier === 'Полезно' ? 'Utility' : priority.tier,
      reason: focus.length ? `Supports ${focus.map((ability) => ability.name).join(', ')} and reinforces ${roles}.` : `Fits this branch by reinforcing ${roles}.`,
      purchaseNote: priority.purchaseNote.replace('золота', 'gold').replace('через', 'via').replace('Предмет из пула героя', 'Available in this hero\'s item pool'),
    }));
    const firstItems = itemPriority.slice(0, 2).map((priority) => data.items.find((item) => item.id === priority.itemId)?.name).filter(Boolean);
    const skillOrder = build.skillOrder.map((step) => {
      const ability = hero.abilities.find((entry) => entry.id === step.abilityId);
      return { ...step, description: skillText(step.description, ability || { name: 'This ability' }) };
    });
    const skillNames = skillOrder.slice(0, 2).map((step) => hero.abilities.find((ability) => ability.id === step.abilityId)?.name).filter(Boolean);
    translated[souvenirId] = {
      ...build,
      name: `${souvenir.name}: ${roles}`,
      summary: `A build focused on ${roles}. ${focusText} Every purchase is restricted to ${hero.name}'s actual item pool.`,
      skillOrder,
      itemPriority,
      relicPriority: build.relicPriority.map((priority) => ({ ...priority, reason: `Adds reliable value to this ${roles} branch.` })),
      augmentPriority: build.augmentPriority.map((priority) => ({ ...priority, reason: `Priority for this branch: ${roles}.` })),
      cogUpgrades: build.cogUpgrades.map((upgrade) => ({ ...upgrade, recommendation: cogsText(upgrade.recommendation) })),
      notes: `Develop ${souvenir.name} with its own augments first. Then follow the listed priorities: ${roles}.`,
      gameplay: [
        `Take ${souvenir.name} in the Front Hall. ${firstSentence(souvenir.description)}`,
        skillNames.length ? `Start with ${skillNames.join(' and ')}. Innate abilities are available from level 1 and require no skill points.` : 'Level abilities according to this branch; innate abilities require no skill points.',
        firstItems.length ? `In the early shops, buy components for ${firstItems.join(' and ')}. Do not wait to complete an entire recipe in one visit.` : 'Buy components for your core items during the early shops.',
        EXCLUSIVE_HINTS_EN[souvenirId] || `Keep reinforcing ${roles}. Choose later souvenirs that support the same mechanics rather than unrelated effects.`,
      ],
    };
  }
  hero.buildOverrides = translated;
  const first = translated[hero.mainSouvenirIds[0]];
  hero.baseBuild = {
    ...first,
    id: hero.id,
    recommendedSouvenirs: sourceHero.baseBuild.recommendedSouvenirs,
  };
}

function nodeDescription(node) {
  const value = node.description;
  const number = value.match(/[\d.,]+/)?.[0] || '';
  const descriptions = {
    'Стартовое золото': `+${number} starting gold.`,
    'Дешевые замены': `Shop rerolls cost ${number}% less.`,
    'Ограниченное предложение': 'Adds one limited offer to the shop.',
    'Бесплатная замена': `${number} free shop reroll per game.`,
    'Ячейка в лавке': 'Adds one item slot to the shop.',
    'Жизненная сила': `+${number} maximum health per level.`,
    'Энергия': `+${number} maximum mana per level.`,
    'Заряженные зелья': `Potions are ${number}% more effective.`,
    'Дополнительная жизнь': '+1 life at the start of each game.',
    'Повышенный запас жизней': '+1 maximum life and +1 life at the start of each game.',
    'Атрибуты': `+${number} to the primary attribute, or one-third of that amount to each attribute for universal heroes.`,
    'Все атрибуты': `+${number} to all attributes.`,
    'Стартовая примочка': 'Start each game with a random common augment.',
    'Улучшение стартовой примочки': 'Your random starting augment is one rarity tier higher.',
    'Крупные скидки': `Increases shop discounts by another ${number}%.`,
    'Дешевые примочки': `Shop augments cost ${number}% less.`,
    'Дешевые жизни': `Lives in the shop cost ${number}% less.`,
    'Больше скидок': '50% chance to receive one additional discount when rerolling the shop.',
    'Талисман удачи': number === '1' ? 'Increases luck.' : 'Further increases luck.',
    'Легендарные примочки': 'Doubles the chance to find a legendary augment.',
    'Дополнительные примочки': 'Rerolling the shop adds one basic item with an augment.',
    'Сопротивление магии': `+${number}% magic resistance.`,
    'Проворство': `+${number} movement speed.`,
    'Броня': `+${number} armor.`,
    'Уклонение': `+${number}% evasion.`,
    'Больше проворства': `+${number}% movement speed.`,
    'Урон от атак': `+${number} attack damage.`,
    'Скорость атаки': `+${number} attack speed.`,
    'Дальность атаки': `+${number} attack range. Melee heroes receive half.`,
    'Больше скорости атаки': `+${number}% attack speed.`,
    'Вампиризм': `+${number}% lifesteal.`,
    'Дальность заклинаний': `+${number} cast range.`,
    'Урон от заклинаний': `+${number}% spell damage.`,
    'Уменьшение перезарядок': `+${number}% cooldown reduction.`,
    'Радиус заклинаний': `+${number} spell area.`,
    'Вампиризм заклинаниями': `+${number}% spell lifesteal.`,
  };
  return descriptions[node.name] || commonText(value);
}
data.upgradeBranches = data.upgradeBranches.map((branch) => {
  const total = branch.nodes.reduce((sum, node) => sum + node.cost, 0);
  return {
    ...branch,
    name: `${BRANCHES[branch.id]} branch`,
    description: `${branch.nodes.length} nodes; the full branch costs ${total} points. Nodes unlock sequentially.`,
    nodes: branch.nodes.map((node) => ({ ...node, name: NODE_NAMES[node.name] || node.name, description: nodeDescription(node) })),
  };
});
data.mode = {
  ...data.mode,
  name: 'Midway of Madness',
  event: 'Dark Carnival',
  description: 'A four-player cooperative Dota 2 mode. Choose a hero and a free starting souvenir in the Front Hall.',
  disclaimer: 'Builds are recommendations based on game files and published analysis, not a guarantee of victory. Random shop offers may require adaptation.',
};
data.sources = data.sources.map((source) => ({ ...source, title: source.title.replace('Официальное обновление Dota 2', 'Official Dota 2 update') }));

const synergyEnglish = {
  'vacuum-flak': ['Vacuum into the Barrage', 'Dark Seer groups enemies while Gyrocopter covers the packed wave with Flak Cannon, Rocket Barrage, and Call Down.', 'More enemies are caught by every area effect, while Surge gives Gyrocopter a safe exit after the attack.', ['Hold Flak Cannon until Dark Seer groups the wave.', 'Use Vacuum on the main pack and signal the grouping point.', 'Activate Flak Cannon and add Call Down while enemies are stacked.', 'Save Surge for the retreat rather than spending it before the combo.']],
  'muerta-legion-arena': ['Arena of the Endless Veil', 'Muerta extends Pierce the Veil through kills while Legion Commander sustains and empowers the team with Gladiators, Unite!', 'Dense waves feed both Muerta\'s ultimate duration and the team sustain inside the arena.', ['Build Pierce the Veil duration, cooldown, and damage with Veilwalker\'s Shroud.', 'Start the combo on a dense wave rather than isolated targets.', 'Place Gladiators, Unite! around allies and the main enemy pack.', 'Finish regular enemies continuously and prioritize Captains for larger extensions.']],
  'hoodwink-maiden-kite': ['Winterwood Kiting', 'Crystal Maiden controls enemies and supplies mana while Hoodwink plants Acorn-firing trees throughout Scurry.', 'Hoodwink gains a safe kiting route while Crystal Maiden adds area damage and protection without any hero unlocks.', ['Take Conifer Caltrops and improve Scurry duration and Acorn Shot bounces.', 'Use Frostbite and Freezing Field near Hoodwink\'s movement route.', 'Keep moving around the controlled zone instead of stopping for manual attacks.', 'Save control and Scurry charges for boss repositioning.']],
  'sniper-execution-squad': ['Captain Execution Line', 'Dark Seer groups enemies, Gyrocopter clears regular units, and Sniper finishes Captains with Assassinate.', 'The team covers Sniper\'s weak wave clear and lets him gain permanent Training Scope stacks.', ['Take Training Scope, Aghanim\'s Scepter, and Assassinate cooldown reduction.', 'Agree to leave low-health Captains for Sniper\'s shot.', 'Group the wave with Vacuum and let Gyrocopter damage the pack.', 'Time Assassinate for the killing blow instead of firing immediately.']],
  'snapfire-physical-squad': ['Armor Break Window', 'Snapfire spends empowered Lil\' Shredder attacks on a priority target before physical allies commit their damage.', 'Build 7007 adds attacks and armor reduction to Lil\' Shredder, creating a strong window for Troll Warlord and other physical dealers.', ['Increase Lil\' Shredder attack count and take Spread Shooter.', 'Wait for Snapfire\'s volley before committing physical damage cooldowns.', 'Use Battle Trance only when Troll can attack safely.', 'Remember that Muerta\'s magic attacks during Pierce the Veil do not benefit from armor reduction in the same way.']],
  'free-four-clear': ['Complete Starter Squad', 'Timbersaw fronts, Gyrocopter clears waves, Lina deletes priority targets, and Crystal Maiden supplies control and mana.', 'The free roster covers frontline, area damage, single-target damage, and support without spending Cogs.', ['Enter packs with Timbersaw while keeping Timber Chain for an escape.', 'Focus Gyrocopter on regular enemies and wave clear.', 'Save Lina\'s burst for Captains and bosses.', 'Position Crystal Maiden near the group without stacking everyone inside one enemy telegraph.']],
  'double-frontline-carnival': ['Double Frontline', 'Legion Commander, Kunkka, and Largo control the wave while Gyrocopter deals sustained ranged damage.', 'Durable frontliners and Largo\'s support reduce deaths while Kunkka adds cleave and control.', ['Avoid stacking both frontliners in the same telegraphed attack.', 'Distribute Largo\'s healing and control between the frontline and Gyrocopter.', 'Keep Gyrocopter at a range where he can attack without crossing the arena.', 'Save a team cooldown and life money before each boss.']],
  'maiden-mana-shield': ['Mana as Health', 'Crystal Maiden uses Gorgon\'s Gem to absorb damage with mana and restore it through spells while two ranged allies deal damage.', 'The support becomes an unusual self-sustaining frontline, freeing a slot for another ranged carry.', ['Take Gorgon\'s Gem and improve spell damage and mana restoration.', 'Do not tank the entire arena deliberately: mana is still finite.', 'Split Gyrocopter and Muerta across angles to avoid one area attack hitting everyone.', 'Return to a conventional frontline if Crystal Maiden runs out of mana too quickly.']],
};
data.synergies = data.synergies.map((synergy) => {
  const [name, essence, strength, implementation] = synergyEnglish[synergy.id];
  return { ...synergy, name, essence: essence.replaceAll('7007', data.mode.gameBuild), strength: strength.replaceAll('7007', data.mode.gameBuild), implementation: implementation.map((step) => step.replaceAll('7007', data.mode.gameBuild)) };
});

const exploitEnglish = {
  'roshan-backstage-aggro': ['Roshan Backstage Aggro Lock', 'A specific backstage exit can leave Roshan chasing one hero while a teammate remains in the arena and farms new enemies.', ['Wait for the main timer to end and Roshan to appear.', 'Have one player draw aggro, exit backstage, and immediately try to return.', 'Keep the second player in the arena to check whether Roshan retains the original target.', 'Stop the attempt if aggro does not lock; lingering near Roshan can cost a life.'], 'Several December 4 reports describe the same sequence. We have not independently repeated it after build 7007.'],
  'clown-cog-rewards': ['Equal Cog Rewards Across Difficulties', 'An open report with screenshots shows identical Cog rewards on Clown and Jester and no party bonus. Repeated farming is therefore more efficient on Clown.', ['Clear each available difficulty once for its first-clear reward.', 'Use a reliable fast wave-clear team for repeat Clown runs.', 'Compare the actual victory reward before starting a farming session.', 'Do not include a party bonus in calculations until the results screen shows it.'], 'The open Valve issue includes reward comparisons on two difficulties and the missing party bonus.'],
  'muerta-permanent-veil': ['Near-Permanent Pierce the Veil', 'Veilwalker\'s Shroud unlocks the ultimate at level 1 and extends it on kills, potentially restoring duration faster than it expires on dense waves.', ['Take Veilwalker\'s Shroud in the Front Hall.', 'Improve kill extensions, duration, and Pierce the Veil cooldown.', 'Activate the ultimate when enough enemies are present.', 'Finish Captains for larger extensions and maintain a safe flight path.'], 'The mechanic and values are present in local build 7007 files. This is an intended souvenir effect, not a confirmed script error.'],
  'hoodwink-900k-trees': ['900,000 Damage from Hoodwink Trees', 'Players report runs dominated by Conifer Caltrops trees and near-continuous Scurry. The result depends heavily on augments.', ['Start with Conifer Caltrops.', 'Increase Scurry duration and Acorn Shot power.', 'Keep moving around a safe part of the arena to plant trees.', 'Check actual stage damage: the souvenir alone does not guarantee the reported record.'], 'The mechanic is confirmed by game files, but the reported damage number and consistency on build 7007 are not independently verified.'],
  'snapfire-negative-armor': ['Eleven Armor Reduction in One Snapfire Volley', 'Build 7007 provides up to seven base Lil\' Shredder attacks, while an augment can add four attacks and one armor reduction per hit.', ['Maximize the number of Lil\' Shredder attacks.', 'Take Spread Shooter when additional targets are useful.', 'Test on a Captain whether every armor reduction stacks as the description implies.', 'Use the short window after the volley for allied physical damage.'], 'Ability and augment values are confirmed locally, but stacking limits and practical damage have not been verified in a run.'],
  'sniper-old-captain-damage': ['Fifty Assassinate Damage per Captain', 'Early guides listed 50 Assassinate damage per Captain kill. Current files reduced the base gain to 30 while preserving permanent scaling.', ['Do not use outdated calculations based on 50 damage per Captain.', 'For build 7007, use +30 Assassinate damage, +3 agility, and 5% cast time reduction per Captain.', 'Continue finishing Captains with Assassinate when building Training Scope.', 'Add Aghanim\'s Scepter and cooldown reduction instead of relying only on the old number.'], 'Local build 7007 data contains captain_damage_gain = 30.'],
};
data.exploits = data.exploits.map((exploit) => {
  const [name, summary, implementation, evidence] = exploitEnglish[exploit.id];
  const updateBuild = (value) => value.replaceAll('7007', data.mode.gameBuild);
  const sourceTitles = {
    'roshan-backstage-aggro': 'Cyber.Sports: gold farming bug',
    'clown-cog-rewards': 'ValveSoftware/Dota2-Gameplay issue 37825',
    'muerta-permanent-veil': 'Escorenews: powerful mode combinations',
    'hoodwink-900k-trees': 'Reddit: Midway of Madness hero discussion',
    'snapfire-negative-armor': 'Dota2.ru: build 7007 changes',
    'sniper-old-captain-damage': 'Dota2.ru: PvE balance changes',
  };
  return { ...exploit, name, summary: updateBuild(summary), implementation: implementation.map(updateBuild), evidence: updateBuild(evidence), sourceTitle: sourceTitles[exploit.id] };
});

await writeFile('public/data/game.en.json', `${JSON.stringify(data, null, 2).replaceAll('Ё', 'Е').replaceAll('ё', 'е')}\n`);
console.log(`English data created: ${data.heroes.length} heroes, ${data.items.length} items, ${data.souvenirs.length} souvenirs.`);
