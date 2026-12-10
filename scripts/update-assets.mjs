import { readFile, writeFile, readdir, unlink, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';

const names = {
  'arc-warden': 'arc_warden', axe: 'axe', bex: 'bex', 'crystal-maiden': 'crystal_maiden', dawnbreaker: 'dawnbreaker',
  'dark-seer': 'dark_seer', dazzle: 'dazzle', gyrocopter: 'gyrocopter',
  hoodwink: 'hoodwink', invoker: 'invoker', 'keeper-of-the-light': 'keeper_of_the_light',
  kez: 'kez', kunkka: 'kunkka', largo: 'largo', 'legion-commander': 'legion_commander',
  lina: 'lina', marci: 'marci', mars: 'mars', mirana: 'mirana', muerta: 'muerta',
  oracle: 'oracle', snapfire: 'snapfire', sniper: 'sniper', 'spirit-breaker': 'spirit_breaker',
  techies: 'techies', timbersaw: 'shredder', 'troll-warlord': 'troll_warlord',
  ursa: 'ursa', venomancer: 'venomancer', 'void-spirit': 'void_spirit', windranger: 'windrunner',
};

const dataPath = 'public/data/game.json';
const data = JSON.parse(await readFile(dataPath, 'utf8'));
const outputDir = path.resolve('public/assets/heroes');
await mkdir(outputDir, { recursive: true });
const temporary = await mkdir(path.join(os.tmpdir(), 'midway-official-renders'), { recursive: true });

function convert(input, output) {
  return new Promise((resolve, reject) => {
    const process = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-vf', 'scale=600:-1:flags=lanczos', '-c:v', 'libwebp', '-quality', '88', output]);
    process.on('error', reject);
    process.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
  });
}

for (const hero of data.heroes) {
  const output = path.join(outputDir, `${hero.id}.webp`);
  if (existsSync(output)) {
    hero.icon = `assets/heroes/${hero.id}.webp`;
    for (const ability of hero.abilities) {
      if (ability.icon.startsWith('assets/heroes/')) ability.icon = hero.icon;
    }
    continue;
  }
  const internalName = names[hero.id];
  if (!internalName) throw new Error(`No internal name for ${hero.id}`);
  const response = await fetch(`https://cdn.akamai.steamstatic.com/apps/dota2/videos/dota_react/heroes/renders/${internalName}.png`);
  if (!response.ok) throw new Error(`${response.status} ${hero.name}`);
  const input = path.join(os.tmpdir(), 'midway-official-renders', `${hero.id}.png`);
  await writeFile(input, Buffer.from(await response.arrayBuffer()));
  await convert(input, output);
  hero.icon = `assets/heroes/${hero.id}.webp`;
  for (const ability of hero.abilities) {
    if (ability.icon.startsWith('assets/heroes/')) ability.icon = hero.icon;
  }
  console.log(`${hero.name}: official render saved`);
}

for (const file of await readdir(outputDir)) {
  if (file.endsWith('-142.webp')) await unlink(path.join(outputDir, file));
}
await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`);
