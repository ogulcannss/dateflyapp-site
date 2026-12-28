// Writes index.html, one folder per language, 404.html, egg/, sitemap.xml and robots.txt from texts.mjs.
// No packages needed. After changing a text or this file, run: node tools/build.mjs
// d/index.html, app-ads.txt, CNAME and assets/ are not touched.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import T from './texts.mjs';
import { eggPage } from './egg.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dateflyapp.com';
const PLAY = 'https://play.google.com/store/apps/details?id=com.datefly.app';
// Google Play's install referrer: which button a pre-registration came from.
const play = (l, medium) => `${PLAY}&referrer=${encodeURIComponent(`utm_source=website&utm_medium=${medium}&utm_campaign=site_${l}`)}`;
const LEGAL = ['https://privacy.dateflyapp.com/', 'https://terms.dateflyapp.com/', 'https://sites.google.com/view/datefly-safety/', 'https://delete.dateflyapp.com/'];
const GIFTS = ['rose', 'matryoshka', 'bosphorus_bridge', 'sakura_gift', 'eiffel_tower', 'taco_gift', 'thai_elephant', 'panda_gift', 'moroccan_lantern', 'bali_temple', 'big_ben_gift', 'windmill_gift'];
const FLAG_LANG = { gb: 'en', tr: 'tr', es: 'es', br: 'pt', fr: 'fr', it: 'it', de: 'de', ru: 'ru', sa: 'ar', in: 'hi', kr: 'ko', bd: 'bn', id: 'id', th: 'th', jp: 'ja', cn: 'zh-Hans', ph: 'fil', vn: 'vi' };
const OG = { en: 'en_US', tr: 'tr_TR', es: 'es_ES', pt: 'pt_BR', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', ru: 'ru_RU', ar: 'ar_AR', hi: 'hi_IN', bn: 'bn_IN', id: 'id_ID', th: 'th_TH', ja: 'ja_JP', zh: 'zh_CN', tl: 'tl_PH', vi: 'vi_VN' };

const langs = Object.keys(T);
const code = (l) => ({ tl: 'fil', zh: 'zh-Hans' })[l] || l;
const url = (l) => (l === 'en' ? '/' : `/${l}/`);
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const css = `/assets/site.css?v=${createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'assets/site.css'))).digest('hex').slice(0, 8)}`;

for (const l of langs)
  for (const k of Object.keys(T.en))
    if (!T[l][k] || (Array.isArray(T.en[k]) && T[l][k].length !== T.en[k].length)) throw new Error(`texts.mjs: ${l}.${k}`);

// First visit to dateflyapp.com: open the page in the browser's language. "#en" (the English link
// in the language list) keeps English. Nothing is stored in the browser.
const PICK = `(function(){if(location.hash==='#en')return;var a=${JSON.stringify(langs)},n=navigator.languages||[navigator.language||'en'];for(var i=0;i<n.length;i++){var l=String(n[i]).toLowerCase().split('-')[0];if(l==='fil')l='tl';if(l==='en')return;if(a.indexOf(l)>0){var s=location.search,r=document.referrer.split('/')[2];if(!s&&r&&r!==location.host)s='?utm_source='+encodeURIComponent(r);location.replace('/'+l+'/'+s);return}}})()`;

// iPhone visitors get a "send to a friend" button instead of Google Play (only where the share menu
// exists). A visitor who came from a post keeps that source: from a ?utm_source= link, or from the
// site they clicked on. Nothing is stored or sent anywhere except in the Google Play link itself.
const APPLE = `(/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))`;
const JS = `(function(){var d=document,q=new URLSearchParams(location.search),s=q.get('utm_source'),r='';try{r=new URL(d.referrer).hostname}catch(e){}
if(!s&&r&&r!==location.hostname)s=r;s=(s||'').toLowerCase().replace(/^(www|m|l|lm)\\./,'').replace(/[^a-z0-9._-]/g,'').slice(0,40);
if(s)d.querySelectorAll('a[data-play]').forEach(function(a){a.href=a.href.replace('utm_source%3Dwebsite','utm_source%3D'+s)});
if(${APPLE}){d.documentElement.classList.add('apple');if(navigator.share)d.querySelectorAll('.tell').forEach(function(b){b.hidden=false;b.onclick=function(){navigator.share({title:d.title,url:d.querySelector('link[rel=canonical]').href+'?utm_source=friend'}).catch(function(){})}})}
var m=d.querySelector('.langs');function shut(){m.open=false}
d.addEventListener('pointerdown',function(e){if(!m.contains(e.target))shut()});
m.addEventListener('focusout',function(e){if(e.relatedTarget&&!m.contains(e.relatedTarget))shut()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.open){shut();m.querySelector('summary').focus()}})})()`;

const PLANE = 'M21 0 4 4 -5 15 -9 15 -4 4 -13 4 -17 9 -20 9 -18 0 -20 -9 -17 -9 -13 -4 -4 -4 -9 -15 -5 -15 4 -4Z';
const flag = (f, cls = '') => `<img${cls && ` class="${cls}"`} src="/assets/flags/${f}.svg" width="40" height="40" alt="" loading="lazy">`;
const leg = (back) => `<svg class="leg${back ? ' back' : ''}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="wide" d="M25 0C25 62 75 38 75 100"/><path class="tall" d="M50 0C44 34 56 66 50 100"/></svg>`;
const dots = (color) => `<svg class="dots" viewBox="0 0 200 18" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 20 + 6} 2h6a5 5 0 0 1 0 11h-3l-4 4v-4.200A5.500 5.500 0 0 1 ${i * 20 + 6} 2Z" fill="${color}"/>`).join('')}</svg>`;

const head = (l, t) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${l === 'en' ? `<script>${PICK}</script>\n` : ''}<title>${e(t.title)}</title>
<meta name="description" content="${e(t.desc)}">
<link rel="canonical" href="${SITE}${url(l)}">
${langs.map((x) => `<link rel="alternate" hreflang="${code(x)}" href="${SITE}${url(x)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta name="theme-color" content="#070b16">
<link rel="icon" type="image/png" sizes="192x192" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DateFly">
<meta property="og:locale" content="${OG[l]}">
<meta property="og:url" content="${SITE}${url(l)}">
<meta property="og:title" content="${e(t.title)}">
<meta property="og:description" content="${e(t.desc)}">
<meta property="og:image" content="${SITE}/assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="DateFly">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="image" href="/assets/globe.webp" fetchpriority="high">
<link rel="stylesheet" href="${css}">
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'DateFly', url: `${SITE}/`, logo: `${SITE}/icon.png`, email: 'support@dateflyapp.com' },
    { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'DateFly', url: `${SITE}/`, publisher: { '@id': `${SITE}/#org` } },
    { '@type': 'WebPage', '@id': `${SITE}${url(l)}#page`, url: `${SITE}${url(l)}`, name: t.title, description: t.desc, inLanguage: code(l), isPartOf: { '@id': `${SITE}/#site` }, audience: { '@type': 'PeopleAudience', requiredMinAge: 18 } },
  ],
}).replace(/</g, '\\u003c')}</script>`;

// Google Play shows no pre-register button on computers, so those get a code to scan (site.css decides).
const button = (l, t) => `<a class="btn" data-play href="${e(play(l, 'button'))}"><svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="M2 1.500 20.500 12 2 22.500Z" fill="currentColor" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/></svg>${e(t.btn)}</a>
    <button type="button" class="btn tell" hidden>${e(t.tell)}</button>
    <div class="scan"><img src="/assets/qr.svg" width="148" height="148" alt="${e(t.btn)}: dateflyapp.com/q"><p>${e(t.scan)}</p></div>`;
const state = (t) => `<div class="state"><p>${e(t.note)}</p><p>${e(t.ios)}</p></div>`;

function page(l) {
  const t = T[l];
  const [home, away, in1, in2, out1, out2] = t.demo;
  const here = `lang="${code(l)}" dir="auto"`;
  const there = `lang="${FLAG_LANG[away]}" dir="auto"`;
  return `<!doctype html>
<html lang="${code(l)}"${l === 'ar' ? ' dir="rtl"' : ''}>
<head>
${head(l, t)}
</head>
<body>
<a class="skip" href="#main">${e(t.skip)}</a>
<header><div class="wrap">
  <a href="${l === 'en' ? '/#en' : url(l)}"><img class="logo" src="/assets/logo.webp" width="162" height="40" alt="DateFly"></a>
  <details class="langs"><summary aria-label="${e(t.langs)}: ${e(t.name)}">${e(t.name)}</summary>
    <ul>${langs.map((x) => `<li><a href="${x === 'en' ? '/#en' : url(x)}" lang="${code(x)}" hreflang="${code(x)}"${x === l ? ' aria-current="page"' : ''}>${e(T[x].name)}</a></li>`).join('')}</ul>
  </details>
</div></header>
<main id="main">
<section class="wrap hero">
  <div>
    <h1>${e(t.h1)}</h1>
    <p class="sub">${e(t.sub)}</p>
    ${button(l, t)}
    ${state(t)}
    <p class="age"><b>18+</b> ${e(t.adult)}</p>
  </div>
  <div class="globe" aria-hidden="true">
    <img src="/assets/globe.webp" width="720" height="582" alt="">
    <svg viewBox="0 0 720 582"><path class="fly" d="${PLANE}"/></svg>
    <span>Hello</span><span>你好</span><span>Olá</span><span>Salut</span>
  </div>
</section>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="route" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100"><stop stop-color="#22e36f"/><stop offset="1" stop-color="#ff5a9d"/></linearGradient></defs></svg>
<div class="wrap route">
  <section class="stop">
    <div><h2>${e(t.s1h)}</h2><p>${e(t.s1p)}</p></div>
    <div class="pic pair" aria-hidden="true">
      <div class="line">${flag(home, 'disc')}<svg viewBox="0 0 200 92"><path d="M4 60Q100-26 196 60" fill="none" stroke="url(#route)" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/><path d="${PLANE}" transform="translate(100 17)" fill="#fff"/></svg>${flag(away, 'disc b')}</div>
      <strong>${e(t.matched)}</strong>
    </div>
  </section>
  ${leg(false)}
  <section class="stop">
    <div><h2>${e(t.s2h)}</h2><p>${e(t.s2p)}</p><p class="small">${e(t.s2n)}</p></div>
    <div class="pic chat" aria-hidden="true">
      <div class="msg">${flag(away)}<div><span ${there}>${e(in1)}</span><small><b>${e(t.tr)}</b><span ${here}>${e(in2)}</span></small></div></div>
      <div class="msg me">${flag(home)}<div><span ${here}>${e(out1)}</span></div></div>
    </div>
  </section>
  ${leg(true)}
  <section class="stop">
    <div><h2>${e(t.s3h)}</h2><p>${e(t.s3p)}</p></div>
    <div class="pic count" aria-hidden="true">
      <div>${flag(home)}${dots('#22e36f')}</div>
      <div>${flag(away)}${dots('#ff5a9d')}</div>
      <div class="call"><svg viewBox="0 0 24 24"><path d="M6.600 2.500 9.500 7.500 7.600 9.700A13 13 0 0 0 14.300 16.400L16.500 14.500 21.500 17.400A3 3 0 0 1 18.300 21.500C10 21 3 14 2.500 5.700A3 3 0 0 1 6.600 2.500Z" fill="currentColor"/></svg><svg viewBox="0 0 24 24"><path d="M4 5.500h9a2.500 2.500 0 0 1 2.500 2.500v8a2.500 2.500 0 0 1-2.500 2.500H4A2.500 2.500 0 0 1 1.500 16V8A2.500 2.500 0 0 1 4 5.500ZM17 10.500l5.500-3.500v10L17 13.500Z" fill="currentColor"/></svg></div>
    </div>
  </section>
  ${leg(false)}
  <section class="stop">
    <div><h2>${e(t.s4h)}</h2><p>${e(t.s4p)}</p><a class="half-egg" href="/egg/?l=${l}">${e(t.egg[14])}</a></div>
    <div class="pic nest" aria-hidden="true">
      <img src="/assets/bird.svg" width="360" height="300" alt="" loading="lazy">
      <span><b ${here}>${e(t.bird[0])}</b><i ${there}>${e(t.bird[1])}</i></span>
      <svg class="egg" viewBox="-24 -28 48 54"><g transform="translate(-1.500) rotate(-4)"><path d="M0-25C-12-25-19-6-19 5A19 18 0 0 0 0 23L-4 14 2 6-4-3 2-13Z" fill="#ff6b93"/><circle cx="-10" cy="6" r="2.600" fill="#5b4636" opacity=".4"/></g><g transform="translate(1.500) rotate(4)"><path d="M0-25C12-25 19-6 19 5A19 18 0 0 1 0 23L-4 14 2 6-4-3 2-13Z" fill="#7ccf4f"/><circle cx="9" cy="-3" r="3" fill="#5b4636" opacity=".4"/></g></svg>
    </div>
  </section>
</div>
<section class="wrap more">
  <h2>${e(t.moreh)}</h2>
  <div class="gifts" aria-hidden="true">${GIFTS.map((g) => `<img src="/assets/gifts/${g}.webp" width="96" height="96" alt="" loading="lazy">`).join('')}</div>
  <dl class="list">${t.more.map(([h, p]) => `<div><dt>${e(h)}</dt><dd>${e(p)}</dd></div>`).join('')}</dl>
</section>
<section class="safe"><div class="wrap">
  <h2>${e(t.safeh)}</h2>
  <div><ul>${t.safe.map((s) => `<li>${e(s)}</li>`).join('')}</ul><a href="${LEGAL[2]}">${e(t.links[2])}</a></div>
</div></section>
<section class="wrap end">
  <h2>${e(t.endh)}</h2>
  ${button(l, t)}
  ${state(t)}
  <p class="free">${e(t.free)}</p>
  <img src="/assets/journey.webp" width="720" height="343" alt="" loading="lazy">
</section>
</main>
<footer><div class="wrap">
  ${LEGAL.map((h, i) => `<a href="${h}">${e(t.links[i])}</a>`).join('\n  ')}
  <p>${e(t.support)}: <a href="mailto:support@dateflyapp.com"><bdi>support@dateflyapp.com</bdi></a></p>
  <p><bdi>© 2026 DateFly</bdi></p>
</div></footer>
<script>${JS}</script>
</body>
</html>
`;
}

const write = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), text);
};
for (const l of langs) write(`${url(l).slice(1)}index.html`, page(l));

write('404.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found · DateFly</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#070b16">
<link rel="icon" href="/icon.png">
<link rel="stylesheet" href="${css}">
</head>
<body>
<header><div class="wrap"><a href="/"><img class="logo" src="/assets/logo.webp" width="162" height="40" alt="DateFly"></a></div></header>
<main class="wrap end">
  <h1>This page flew off</h1>
  <p class="free">The address may be mistyped or the page may have moved.</p>
  <a class="btn" href="/">Go to the DateFly home page</a>
  <img src="/assets/journey.webp" width="720" height="343" alt="">
</main>
</body>
</html>
`);

// q/ is the address in the code on the site: Android goes to Google Play, everyone else to the site.
write('q/index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DateFly</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#070b16">
<script>location.replace(/Android/.test(navigator.userAgent)?${JSON.stringify(play('scan', 'qr'))}:'/?utm_source=qr')</script>
<link rel="icon" href="/icon.png">
<link rel="stylesheet" href="${css}">
</head>
<body><main class="wrap end"><h1>DateFly</h1><a class="btn" href="${e(play('scan', 'qr'))}">Google Play</a></main></body>
</html>
`);

write('egg/index.html', eggPage({ T, langs, code, css, site: SITE, play, apple: APPLE, birdSvg: fs.readFileSync(path.join(ROOT, 'assets/bird.svg'), 'utf8'), e }));

// Every file a page points to must exist.
for (const l of langs)
  for (const [, f] of page(l).matchAll(/(?:src|href)="\/([^"?#]*)/g))
    if (!fs.existsSync(path.join(ROOT, f))) throw new Error(`missing file: ${f}`);

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${langs.map((l) => `<url><loc>${SITE}${url(l)}</loc>${langs.map((x) => `<xhtml:link rel="alternate" hreflang="${code(x)}" href="${SITE}${url(x)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${langs.length} pages written`);
