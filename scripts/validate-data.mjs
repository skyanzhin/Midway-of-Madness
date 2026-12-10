import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const data = JSON.parse(readFileSync('public/data/game.json', 'utf8'));
const english = JSON.parse(readFileSync('public/data/game.en.json', 'utf8'));
const errors = [];
if (data.schemaVersion !== 3) errors.push('Ожидалась схема данных версии 3');
if (/[Ёё]/.test(JSON.stringify(data))) errors.push('В видимых данных не должно быть букв Ё/ё');
const unique = (values, label) => {
  if (new Set(values).size !== values.length) errors.push(`Дубликаты идентификаторов: ${label}`);
};

unique(data.heroes.map((hero) => hero.id), 'heroes');
unique(data.items.map((item) => item.id), 'items');
unique(data.souvenirs.map((souvenir) => souvenir.id), 'souvenirs');
unique(data.synergies.map((synergy) => synergy.id), 'synergies');
unique(data.exploits.map((exploit) => exploit.id), 'exploits');

const heroIds = new Set(data.heroes.map((hero) => hero.id));
const itemIds = new Set(data.items.map((item) => item.id));
const souvenirIds = new Set(data.souvenirs.map((souvenir) => souvenir.id));
for (const hero of data.heroes) {
  unique(hero.abilities.map((ability) => ability.id), `${hero.id}.abilities`);
  unique(hero.augments.map((augment) => augment.id), `${hero.id}.augments`);
  const abilityIds = new Set(hero.abilities.map((ability) => ability.id));
  const augmentIds = new Set(hero.augments.map((augment) => augment.id));
  for (const id of hero.souvenirPool) if (!souvenirIds.has(id)) errors.push(`${hero.id}: нет сувенира ${id}`);
  for (const id of [...hero.itemPool, ...hero.relicPool]) if (!itemIds.has(id)) errors.push(`${hero.id}: нет предмета ${id}`);
  for (const step of hero.baseBuild.skillOrder) {
    if (!abilityIds.has(step.abilityId)) errors.push(`${hero.id}: нет способности ${step.abilityId}`);
    const ability = hero.abilities.find((entry) => entry.id === step.abilityId);
    if (ability?.tags.some((tag) => tag.toLowerCase().includes('врожд'))) errors.push(`${hero.id}: врожденная способность попала в прокачку: ${ability.name}`);
  }
  for (const priority of hero.baseBuild.augmentPriority) if (!augmentIds.has(priority.augmentId)) errors.push(`${hero.id}: нет примочки ${priority.augmentId}`);
  for (const priority of [...hero.baseBuild.itemPriority, ...hero.baseBuild.relicPriority]) if (!itemIds.has(priority.itemId)) errors.push(`${hero.id}: нет предмета билда ${priority.itemId}`);
  for (const id of [...hero.baseBuild.situationalItems, ...hero.baseBuild.recommendedSouvenirs]) {
    if (!itemIds.has(id) && !souvenirIds.has(id)) errors.push(`${hero.id}: битая ссылка ${id}`);
  }
  if (hero.available && (!hero.baseBuild.itemPriority.length || !hero.baseBuild.skillOrder.length || !hero.baseBuild.recommendedSouvenirs.length)) errors.push(`${hero.id}: не заполнена основа доступного героя`);
  if (hero.mainSouvenirIds.length !== 16) errors.push(`${hero.id}: Main pool должен содержать 16 сувениров`);
  for (const id of hero.flexSouvenirIds) if (hero.mainSouvenirIds.includes(id)) errors.push(`${hero.id}: Main/Flex пересекаются на ${id}`);
  for (const [souvenirId, build] of Object.entries(hero.buildOverrides)) {
    const label = `${hero.id}/${souvenirId}`;
    if (!hero.souvenirPool.includes(souvenirId)) errors.push(`${label}: сувенир не входит в пул героя`);
    if (!build.itemPriority.length || !build.augmentPriority.length || !build.relicPriority.length) errors.push(`${label}: билд неполный`);
    for (const priority of build.itemPriority) if (!hero.itemPool.includes(priority.itemId)) errors.push(`${label}: предмет вне пула ${priority.itemId}`);
    for (const priority of build.relicPriority) if (!hero.relicPool.includes(priority.itemId)) errors.push(`${label}: реликвия вне пула ${priority.itemId}`);
    for (const priority of build.augmentPriority) if (!augmentIds.has(priority.augmentId)) errors.push(`${label}: примочка вне пула ${priority.augmentId}`);
    for (const id of build.situationalItems) if (!hero.itemPool.includes(id)) errors.push(`${label}: ситуативный предмет вне пула ${id}`);
    for (const id of build.recommendedSouvenirs) if (!hero.souvenirPool.includes(id)) errors.push(`${label}: следующий сувенир вне пула ${id}`);
    for (const step of build.skillOrder) {
      const ability = hero.abilities.find((entry) => entry.id === step.abilityId);
      if (!ability) errors.push(`${label}: способность вне пула ${step.abilityId}`);
      if (ability?.tags.some((tag) => tag.toLowerCase().includes('врожд'))) errors.push(`${label}: врожденка в прокачке ${ability.name}`);
    }
    const regular = new Set(build.itemPriority.map((priority) => priority.itemId));
    for (const priority of build.relicPriority) if (regular.has(priority.itemId)) errors.push(`${label}: дублируется ${priority.itemId}`);
  }
}

for (const synergy of data.synergies) {
  if (synergy.heroIds.length < 2 || synergy.heroIds.length > 4) errors.push(`${synergy.id}: связка должна содержать от 2 до 4 героев`);
  if (!synergy.implementation.length) errors.push(`${synergy.id}: не заполнена реализация`);
  for (const id of synergy.heroIds) if (!heroIds.has(id)) errors.push(`${synergy.id}: нет героя ${id}`);
  for (const id of synergy.souvenirIds) if (!souvenirIds.has(id)) errors.push(`${synergy.id}: нет сувенира ${id}`);
}
for (const exploit of data.exploits) {
  if (!['confirmed', 'outdated', 'unconfirmed'].includes(exploit.status)) errors.push(`${exploit.id}: неизвестный статус ${exploit.status}`);
  if (!exploit.implementation.length || !exploit.evidence) errors.push(`${exploit.id}: не заполнена инструкция или проверка`);
  for (const id of exploit.heroIds) {
    const hero = data.heroes.find((entry) => entry.id === id);
    if (!hero) errors.push(`${exploit.id}: нет героя ${id}`);
    else if (!hero.available) errors.push(`${exploit.id}: герой еще недоступен ${id}`);
  }
  for (const id of exploit.souvenirIds) if (!souvenirIds.has(id)) errors.push(`${exploit.id}: нет сувенира ${id}`);
}

for (const entity of [...data.items, ...data.souvenirs, ...data.heroes, ...data.heroes.flatMap((hero) => hero.abilities)]) {
  if (!entity.icon) errors.push(`Нет иконки у ${entity.name}`);
  else if (!existsSync(path.join('public', entity.icon))) errors.push(`Нет файла иконки ${entity.icon}`);
}

for (const souvenir of data.souvenirs) {
  if (!souvenir.description) errors.push(`Пустое описание сувенира ${souvenir.name}`);
  for (const augment of souvenir.augments) {
    if (/^[a-z][a-z0-9_ ]*$/.test(augment.stat)) errors.push(`${souvenir.id}: техническое название параметра ${augment.stat}`);
    if (/^[+−]0(?:%|$)/.test(augment.values[0] || '')) errors.push(`${souvenir.id}: нулевой первый уровень у ${augment.stat}`);
    if (!augment.values.length || augment.values.length > 4) errors.push(`${souvenir.id}: неверное число уровней у ${augment.stat}`);
  }
}
const trainingScope = data.souvenirs.find((souvenir) => souvenir.id === 'training-scope');
const trainingExpected = [
  ['ловкость за убийство капитана', ['+2', '+3']],
  ['урон в конусе', ['+25%', '+33%']],
  ['урон Assassinate за убийство капитана', ['+20', '+30']],
  ['сокращение времени применения за убийство капитана', ['+2,5%', '+5%']],
];
if (JSON.stringify(trainingScope?.augments.map((augment) => [augment.stat, augment.values])) !== JSON.stringify(trainingExpected)) errors.push('Training Scope: параметры не совпадают с локальными KV');

const nodes = data.upgradeBranches.reduce((sum, branch) => sum + branch.nodes.length, 0);
const overrideCount = data.heroes.reduce((sum, hero) => sum + Object.keys(hero.buildOverrides).length, 0);
const expectedOverrideCount = data.heroes.reduce((sum, hero) => sum + hero.souvenirPool.length, 0);
if (overrideCount !== expectedOverrideCount) errors.push(`Стартовых веток: ${overrideCount} вместо ${expectedOverrideCount}`);
if (data.heroes.length !== 31) errors.push(`Героев: ${data.heroes.length} вместо 31`);
if (data.heroes.filter((hero) => hero.available).length !== 31) errors.push('Ожидалось 31 доступный герой');
if (data.souvenirs.length !== 186) errors.push(`Сувениров: ${data.souvenirs.length} вместо 186`);
if (data.items.length !== 71) errors.push(`Предметов: ${data.items.length} вместо 71`);
if (nodes !== 64) errors.push(`Узлов: ${nodes} вместо 64`);

if (english.heroes.length !== data.heroes.length || english.items.length !== data.items.length || english.souvenirs.length !== data.souvenirs.length) errors.push('EN-каталог не совпадает по размеру с RU');
const englishText = [];
for (const hero of english.heroes) {
  englishText.push(hero.primaryAttribute, hero.summary, hero.roles, hero.stats);
  for (const ability of hero.abilities) englishText.push(ability.name, ability.description, ability.modeText, ability.values, ability.notes, ability.tags);
  for (const augment of hero.augments) englishText.push(augment.name, augment.stat, augment.values);
  for (const talent of hero.talents) englishText.push(talent.left, talent.right);
  const builds = [hero.baseBuild, ...Object.values(hero.buildOverrides)];
  for (const build of builds) {
    englishText.push(build.name, build.summary, build.notes, build.gameplay);
    englishText.push(build.skillOrder.map((step) => step.description));
    englishText.push(build.itemPriority.map((priority) => [priority.tier, priority.reason, priority.purchaseNote]));
    englishText.push(build.relicPriority.map((priority) => priority.reason), build.augmentPriority.map((priority) => priority.reason));
    englishText.push(build.cogUpgrades.map((upgrade) => upgrade.recommendation));
  }
}
for (const item of english.items) englishText.push(item.name, item.description, item.stats, item.recipe);
for (const souvenir of english.souvenirs) englishText.push(souvenir.name, souvenir.description, souvenir.augments);
englishText.push(english.upgradeBranches, english.synergies, english.exploits);
if (/[А-Яа-я]/.test(JSON.stringify(englishText))) {
  const sample = JSON.stringify(englishText).match(/.{0,60}[А-Яа-я].{0,100}/)?.[0];
  errors.push(`В видимых EN-данных остался русский текст: ${sample}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Данные корректны: ${data.heroes.length} героев, ${data.items.length} предметов, ${data.souvenirs.length} сувениров, ${nodes} узлов. Все ссылки и локальные иконки проверены.`);
}
