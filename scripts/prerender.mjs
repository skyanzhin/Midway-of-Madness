import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { renderApp } from '../.prerender/entry-server.js';

const [template, ru, en] = await Promise.all([
  readFile('dist/index.html', 'utf8'),
  readFile('public/data/game.json', 'utf8').then(JSON.parse),
  readFile('public/data/game.en.json', 'utf8').then(JSON.parse),
]);
const siteUrl = (process.env.VITE_SITE_URL || 'https://dotasage.workers.dev').replace(/\/$/, '');
const basePath = (process.env.VITE_BASE_PATH || '/').replace(/\/$/, '');
const languages = { ru, en };
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const absolute = (route) => `${siteUrl}${basePath}${route}`;
const sectionMeta = {
  upgrades: [{ ru: 'Улучшения за шестеренки', en: 'Cog upgrades' }, { ru: 'Все 64 узла постоянных улучшений Балагана безумия.', en: 'All 64 permanent upgrade nodes in Midway of Madness.' }],
  relics: [{ ru: 'Реликвии и рецепты', en: 'Relics and recipes' }, { ru: 'Эффекты, рецепты и пулы героев всех реликвий режима.', en: 'Effects, recipes, and eligible hero pools for every relic in the mode.' }],
  synergies: [{ ru: 'Связки героев', en: 'Hero synergies' }, { ru: 'Командные связки от 2 до 4 героев и порядок их реализации.', en: 'Team combinations for two to four heroes with execution steps.' }],
  exploits: [{ ru: 'Абузы и проверка механик', en: 'Exploits and mechanics checks' }, { ru: 'Подтвержденные, неподтвержденные и устаревшие абузы режима.', en: 'Confirmed, unconfirmed, and outdated exploits in the mode.' }],
};

function metadata(route, language, data) {
  const home = { ru: 'Балаган безумия — билды и гайды', en: 'Midway of Madness — builds and guides' };
  const homeDescription = { ru: 'Билды по стартовому сувениру, способности, примочки, реликвии и связки героев в Балагане безумия Dota 2.', en: 'Builds by starting souvenir, abilities, augments, relics, and hero synergies in Dota 2 Midway of Madness.' };
  if (route === '/midway-of-madness/') return { title: `${home[language]} | DotaSage`, description: homeDescription[language], index: true };
  const hero = route.match(/^\/midway-of-madness\/hero\/([^/]+)(\/compare)?\/?$/)?.[1];
  if (hero) {
    const entry = data.heroes.find((item) => item.id === hero);
    const compare = route.includes('/compare');
    return {
      title: `${entry.name}${compare ? (language === 'en' ? ' build comparison' : ' — сравнение билдов') : language === 'en' ? ' builds and souvenirs' : ' — билды и сувениры'} | DotaSage`,
      description: language === 'en' ? `${entry.name} abilities, augments, starting souvenirs, items, and relic recipes for Midway of Madness.` : `Способности, примочки, стартовые сувениры, предметы и рецепты реликвий ${entry.name} в Балагане безумия.`,
      index: entry.available,
    };
  }
  for (const [section, meta] of Object.entries(sectionMeta)) {
    if (route.startsWith(`/midway-of-madness/${section}`)) return { title: `${meta[0][language]} | DotaSage`, description: meta[1][language], index: true };
  }
  return { title: 'DotaSage', description: homeDescription[language], index: false };
}
function jsonLd(route, language, data, meta, canonical) {
  const graph = [{ '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'DotaSage', url: siteUrl, inLanguage: ['ru', 'en'] }];
  graph.push({
    '@type': route === '/midway-of-madness/' ? 'CollectionPage' : 'TechArticle', headline: meta.title.replace(' | DotaSage', ''),
    description: meta.description, inLanguage: language, dateModified: data.mode.localFilesSyncedAt || data.mode.sourceUpdatedAt,
    mainEntityOfPage: canonical, isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@type': 'VideoGame', name: 'Dota 2', sameAs: 'https://www.dota2.com/' },
  });
  return { '@context': 'https://schema.org', '@graph': graph };
}
function verificationTags() {
  const values = [
    ['google-site-verification', process.env.VITE_GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01', process.env.VITE_BING_SITE_VERIFICATION],
    ['yandex-verification', process.env.VITE_YANDEX_VERIFICATION],
  ];
  return values.filter(([, value]) => value).map(([name, content]) => `<meta name="${name}" content="${escape(content)}">`).join('');
}
function analyticsTag() {
  const token = process.env.VITE_CLOUDFLARE_ANALYTICS_TOKEN;
  return token ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${escape(token)}"}'></script>` : '';
}
function routeUrl(route) { return route.endsWith('/') ? route : `${route}/`; }
const rendered = [];
for (const [language, data] of Object.entries(languages)) {
  const routes = ['/midway-of-madness/', '/midway-of-madness/upgrades/', '/midway-of-madness/relics/', '/midway-of-madness/synergies/', '/midway-of-madness/exploits/'];
  for (const hero of data.heroes) {
    routes.push(`/midway-of-madness/hero/${hero.id}/`);
    if (hero.available) routes.push(`/midway-of-madness/hero/${hero.id}/compare/`);
  }
  for (const route of routes) {
    const localized = `/${language}${routeUrl(route)}`;
    const meta = metadata(route, language, data);
    const canonical = absolute(localized);
    const alternate = absolute(`/en${routeUrl(route)}`);
    const russian = absolute(`/ru${routeUrl(route)}`);
    const app = renderApp(localized, language, data);
    const head = [
      `<meta name="description" content="${escape(meta.description)}">`,
      `<link rel="canonical" href="${escape(canonical)}">`,
      `<link rel="alternate" hreflang="ru" href="${escape(russian)}">`,
      `<link rel="alternate" hreflang="en" href="${escape(alternate)}">`,
      `<link rel="alternate" hreflang="x-default" href="${escape(alternate)}">`,
      `<meta name="robots" content="${meta.index ? 'index,follow,max-snippet:-1,max-image-preview:large' : 'noindex,follow'}">`,
      `<meta property="og:type" content="website"><meta property="og:site_name" content="DotaSage">`,
      `<meta property="og:title" content="${escape(meta.title)}"><meta property="og:description" content="${escape(meta.description)}">`,
      `<meta property="og:url" content="${escape(canonical)}"><meta property="og:locale" content="${language === 'ru' ? 'ru_RU' : 'en_US'}">`,
      `<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${escape(meta.title)}"><meta name="twitter:description" content="${escape(meta.description)}">`,
      verificationTags(), `<script type="application/ld+json">${JSON.stringify(jsonLd(route, language, data, meta, canonical)).replace(/</g, '\\u003c')}</script>`, analyticsTag(),
    ].join('\n');
    let html = template.replace('<html lang="ru">', `<html lang="${language}">`)
      .replace(/<title>.*?<\/title>/, `<title>${escape(meta.title)}</title>`)
      .replace(/\s*<meta name="description"[^>]*>/, '')
      .replace('</head>', `${head}\n</head>`)
      .replace('<div id="root"></div>', `<div id="root">${app}</div>`);
    const output = path.join('dist', localized, 'index.html');
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, html);
    if (meta.index) rendered.push({ localized, russian, alternate, canonical, language });
  }
}
const root = `<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DotaSage — Dota 2 guides</title><meta name="description" content="Dota 2 guides, builds, mechanics, and compendiums."><link rel="canonical" href="${escape(siteUrl)}"><script>const stored=localStorage.getItem('dotasage-language');const lang=stored==='ru'||stored==='en'?stored:navigator.languages.some(x=>x.toLowerCase().startsWith('ru'))?'ru':'en';location.replace('${basePath}/'+lang+'/midway-of-madness/');</script></head><body><p><a href="${basePath}/ru/midway-of-madness/">Русский</a> · <a href="${basePath}/en/midway-of-madness/">English</a></p></body></html>`;
await writeFile('dist/index.html', root);
const notFound = renderApp('/404', 'ru', ru);
await writeFile('dist/404.html', template.replace('<div id="root"></div>', `<div id="root">${notFound}</div>`).replace(/<title>.*?<\/title>/, '<title>404 | DotaSage</title>'));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${rendered.map((entry) => `<url><loc>${escape(entry.canonical)}</loc><xhtml:link rel="alternate" hreflang="ru" href="${escape(entry.russian)}"/><xhtml:link rel="alternate" hreflang="en" href="${escape(entry.alternate)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${escape(entry.alternate)}"/><lastmod>${ru.mode.localFilesSyncedAt || ru.mode.sourceUpdatedAt}</lastmod></url>`).join('')}</urlset>`;
await writeFile('dist/sitemap.xml', sitemap);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}${basePath}/sitemap.xml\n`);
console.log(`Prerendered ${Object.keys(languages).length * rendered.length / 2} localized pages; sitemap contains ${rendered.length} URLs.`);
