import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';

const cache = path.resolve('local-admin/asset-cache');
await mkdir(cache, { recursive: true });
const cdn = 'https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react';
const spells = [
  'bex_cosmic_horrors', 'bex_eldritch_grasp', 'bex_shriek', 'bex_tendril', 'bex_howling_mass', 'bex_madness', 'bex_engorge',
  'dawnbreaker_fire_wreath', 'dawnbreaker_celestial_hammer', 'dawnbreaker_luminosity', 'dawnbreaker_converge', 'dawnbreaker_break_of_dawn', 'dawnbreaker_solar_guardian',
];
const souvenirSources = {
  'bloated-bilesac': 'bex_cosmic_horrors', 'curse-whistle': 'bex_shriek', 'engorgers-orb': 'bex_howling_mass', 'fertile-wraps': 'bex_eldritch_grasp',
  'gleaming-hammer': 'dawnbreaker_celestial_hammer', 'pulsar-explosion': 'dawnbreaker_solar_guardian', 'solar-battery': 'dawnbreaker_luminosity', 'sunward-armor': 'dawnbreaker_fire_wreath',
};
const itemSources = { apex: 'apex', 'arcanists-armor': 'force_field', 'vindicators-axe': 'vindicators_axe' };

function convert(input, output, width) {
  return new Promise((resolve, reject) => {
    const process = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-vf', `scale=${width}:-1:flags=lanczos`, '-c:v', 'libwebp', '-quality', '92', output]);
    process.on('error', reject);
    process.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${output}`)));
  });
}

async function download(url, destination, width) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  const input = path.join(cache, path.basename(url));
  await writeFile(input, Buffer.from(await response.arrayBuffer()));
  await mkdir(path.dirname(destination), { recursive: true });
  await convert(input, destination, width);
  console.log(path.basename(destination));
}

for (const id of spells) await download(`${cdn}/abilities/${id}.png`, path.resolve(`public/assets/spells/${id}-64.webp`), 64);
await download(`${cdn}/abilities/bex_shriek.png`, path.resolve('public/assets/spells/bex_shriek_stop-64.webp'), 64);
await download(`${cdn}/abilities/dawnbreaker_luminosity.png`, path.resolve('public/assets/spells/dawnbreaker_luminosity_dc-64.webp'), 64);
await download(`${cdn}/abilities/dawnbreaker_break_of_dawn.png`, path.resolve('public/assets/spells/dawnbreaker_break_of_dawn_dc-64.webp'), 64);
for (const [id, source] of Object.entries(souvenirSources)) await download(`${cdn}/abilities/${source}.png`, path.resolve(`public/assets/souvenirs/${id}-64.webp`), 64);
for (const [id, source] of Object.entries(itemSources)) await download(`${cdn}/items/${source}.png`, path.resolve(`public/assets/items/${id}-88.webp`), 88);

const localImages = path.resolve('local-admin/extracted/panorama/images/items/dark_carnival_game_mode');
await convert(path.join(localImages, 'vermillion_robe_png.png'), path.resolve('public/assets/items/vermillion-robe-88.webp'), 88);
await convert(path.join(localImages, 'dark_carnival_relic_monkeys_paw_png.png'), path.resolve('public/assets/souvenirs/monkeys-paw-64.webp'), 64);
await convert(path.join(localImages, 'dark_carnival_relic_riftshadow_crystal_png.png'), path.resolve('public/assets/souvenirs/riftshadow-crystal-64.webp'), 64);

console.log('Новые иконки сохранены.');
