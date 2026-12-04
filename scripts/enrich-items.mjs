import { readFile, writeFile } from 'node:fs/promises';

const path = 'public/data/game.json';
const officialPath = process.env.DOTA_CONSTANTS_ITEMS_PATH;
if (!officialPath) throw new Error('Задайте DOTA_CONSTANTS_ITEMS_PATH');
const data = JSON.parse(await readFile(path, 'utf8'));
const official = JSON.parse(await readFile(officialPath, 'utf8'));
const byName = new Map(Object.values(official).filter((item) => item.dname).map((item) => [item.dname.toLowerCase(), item]));
for (const item of data.items) {
  const source = byName.get(item.name.toLowerCase());
  if (!source) continue;
  item.officialCost = source.cost;
  item.analysisText = [
    source.dname,
    ...(source.abilities || []).map((ability) => `${ability.title}: ${ability.description}`),
    ...(source.attrib || []).map((attribute) => `${attribute.key}: ${attribute.display || attribute.value}`),
  ].join('\n');
}
await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Официальные механики сопоставлены с ${data.items.filter((item) => item.analysisText).length} предметами из ${data.items.length}.`);
