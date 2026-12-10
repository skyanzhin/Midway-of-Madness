import { readFile, writeFile } from 'node:fs/promises';

const path = 'public/data/game.json';
const data = JSON.parse(await readFile(path, 'utf8'));
const chunks = await Promise.all(Array.from({ length: 5 }, async (_, index) => {
  const response = await fetch(`https://midwaymadness.org/_d/midway/heroes-detail-7022-p${index + 1}`);
  if (!response.ok) throw new Error(`${response.status}: часть ${index + 1}`);
  return response.json();
}));
const profiles = chunks.flatMap((chunk) => chunk.heroes || []);
const aliases = { timbersaw: 'shredder', windranger: 'windrunner' };
const normalize = (id) => id.replace(/^item_dark_carnival_relic_/, '').replaceAll('_', '-');
const known = new Set(data.souvenirs.map((souvenir) => souvenir.id));

for (const hero of data.heroes) {
  const profile = profiles.find((entry) => entry.id === (aliases[hero.id] || hero.id.replaceAll('-', '_')));
  if (!profile) throw new Error(`Нет структурированных пулов ${hero.id}`);
  const convert = (ids) => ids.map(normalize).filter((id) => {
    if (!known.has(id)) throw new Error(`${hero.id}: неизвестный сувенир ${id}`);
    return true;
  });
  hero.mainSouvenirIds = convert(profile.mainSouvenirIds);
  hero.flexSouvenirIds = convert(profile.flexSouvenirIds);
  hero.souvenirPool = [...hero.mainSouvenirIds, ...hero.flexSouvenirIds];
  hero.buildOverrides = Object.fromEntries(Object.entries(hero.buildOverrides).filter(([id]) => hero.mainSouvenirIds.includes(id)));
  console.log(`${hero.name}: ${hero.mainSouvenirIds.length} Main + ${hero.flexSouvenirIds.length} Flex`);
}
data.mode.poolsUpdatedAt = '2026-12-10';
await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Сохранено ${data.heroes.reduce((sum, hero) => sum + hero.mainSouvenirIds.length, 0)} стартовых веток для ${data.heroes.length} героев.`);
