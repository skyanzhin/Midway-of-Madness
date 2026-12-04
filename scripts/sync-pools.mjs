import { readFile, writeFile } from 'node:fs/promises';

const path = 'public/data/game.json';
const data = JSON.parse(await readFile(path, 'utf8'));
const byName = new Map(data.souvenirs.map((souvenir) => [souvenir.name, souvenir]));

async function loadHero(hero) {
  const response = await fetch(`https://midwaymadness.org/heroes/${hero.id}`);
  if (!response.ok) throw new Error(`${response.status} ${hero.id}`);
  const html = await response.text();
  const raw = html.match(/<script type="application\/json" id="mm-bootstrap-data">([\s\S]*?)<\/script>/)?.[1];
  if (!raw) throw new Error(`Нет структурированных пулов ${hero.id}`);
  const source = JSON.parse(raw).hero;
  const sourceItems = new Map(JSON.parse(raw).souvenirs.items.map((item) => [item.id, item]));
  function convert(ids) {
    return ids.map((id) => {
      const sourceName = sourceItems.get(id)?.name;
      const souvenir = byName.get(sourceName);
      if (!souvenir) throw new Error(`${hero.id}: неизвестный сувенир ${sourceName || id}`);
      return souvenir.id;
    });
  }
  hero.mainSouvenirIds = convert(source.mainSouvenirIds);
  hero.flexSouvenirIds = convert(source.flexSouvenirIds);
  hero.souvenirPool = [...hero.mainSouvenirIds, ...hero.flexSouvenirIds];
  hero.buildOverrides = Object.fromEntries(Object.entries(hero.buildOverrides).filter(([id]) => hero.mainSouvenirIds.includes(id)));
  console.log(`${hero.name}: ${hero.mainSouvenirIds.length} Main + ${hero.flexSouvenirIds.length} Flex`);
}

for (let index = 0; index < data.heroes.length; index += 4) {
  await Promise.all(data.heroes.slice(index, index + 4).map(loadHero));
}
data.mode.poolsUpdatedAt = '2026-12-04';
await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Сохранено ${data.heroes.reduce((sum, hero) => sum + hero.mainSouvenirIds.length, 0)} стартовых веток.`);
