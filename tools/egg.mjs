// The /egg/ page: one person picks a colour and sends half an egg, the other adds a colour and a bird hatches.
// Everything is in the address (?a=2 is half an egg, ?a=2&b=5 is a hatched one); nothing is stored or sent.
export const COLORS = ['#ff6b93', '#ff9040', '#ffd34d', '#7ccf4f', '#2fc7b4', '#4aa8ff', '#a883ff', '#f3f6fc'];
const L = 'M0-25C-12-25-19-6-19 5A19 18 0 0 0 0 23L-4 14 2 6-4-3 2-13Z';
const R = 'M0-25C12-25 19-6 19 5A19 18 0 0 1 0 23L-4 14 2 6-4-3 2-13Z';

const CSS = `
.eggpage { max-width: 520px; padding-block: 12px 40px; text-align: center; }
.eggpage h1 { font-size: clamp(1.9rem, 1.5rem + 2vw, 2.6rem); }
.eggpage h1:focus { outline: none; }
.eggpage > p { margin-top: 12px; color: #d5ddec; }
.stage { position: relative; width: min(100%, 420px); margin: 18px auto 0; aspect-ratio: 6 / 5; }
.stage > * { position: absolute; inset: 0; width: 100%; height: 100%; }
.half { transition: transform .7s cubic-bezier(.3, 1.5, .5, 1), opacity .35s; }
.l { transform: translateX(-3px) rotate(-3deg); }
.r { transform: translateX(3px) rotate(3deg); }
.ghost { fill: none; stroke: #7f90b3; stroke-width: .8; stroke-dasharray: 2 1.8; }
.join .half { transform: none; }
.join .shell { animation: wob .5s .7s 2; }
.bird { border-radius: 26px; overflow: hidden; opacity: 0; transform: scale(.7); transition: opacity .35s, transform .55s cubic-bezier(.3, 1.5, .5, 1); }
.done .bird { opacity: 1; transform: none; }
.done .l { transform: translate(-22px, 10px) rotate(-40deg); opacity: 0; }
.done .r { transform: translate(22px, 10px) rotate(40deg); opacity: 0; }
@keyframes wob { 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
@media (prefers-reduced-motion: reduce) { .half, .bird { transition: none; } .join .shell { animation: none; } }
fieldset { margin: 18px 0 0; padding: 0; border: 0; }
legend { width: 100%; padding: 0; font-weight: 700; }
.colors { display: grid; grid-template-columns: repeat(4, 48px); justify-content: center; gap: 4px 10px; margin-top: 6px; }
@media (min-width: 560px) { .colors { grid-template-columns: repeat(8, 48px); gap: 4px; } }
.colors label { position: relative; width: 48px; height: 48px; }
.colors input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.colors i { position: absolute; inset: 6px; border-radius: 50%; background: var(--c); pointer-events: none; }
.colors input:checked + i { box-shadow: 0 0 0 3px var(--bg), 0 0 0 6px var(--text); }
.colors input:focus-visible + i { outline: 3px solid var(--green); outline-offset: 7px; }
.eggpage .btn { width: 100%; max-width: 380px; margin-top: 22px; }
.eggpage .plain { margin-top: 0; background: none; border: 1px solid var(--line); color: var(--text); }
.eggpage .plain:hover { background: var(--card); }
.eggpage .said { min-height: 1.6em; margin-top: 8px; color: #8ff0b6; }
.app { margin-top: 26px; padding-top: 22px; border-top: 1px solid var(--line); }
.app .btn { margin-top: 0; } .app .scan { justify-content: center; margin-top: 0; }
.app .state, .app .age { margin-inline: auto; justify-content: center; }
[hidden] { display: none !important; }`;

// Runs in the browser. D = {texts, colors}.
const client = `(function(){var $=function(i){return document.getElementById(i)},q=new URLSearchParams(location.search),T=D.t,C=D.c;
function pick(v){return /^[0-7]$/.test(v||'')?+v:-1}
var want=[q.get('l')].concat(navigator.languages||[navigator.language||'en']),l='en';
for(var i=0;i<want.length;i++){var x=String(want[i]||'').toLowerCase().split('-')[0];if(x==='fil')x='tl';if(T[x]){l=x;break}}
var t=T[l],h=document.documentElement;h.lang=t.code;h.dir=l==='ar'?'rtl':'ltr';if(APPLE)h.classList.add('apple');
var a=pick(q.get('a')),b=a<0?-1:pick(q.get('b')),friend=a>=0,mine=friend?(a+3)%8:0,stage=$('stage');
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function dark(c){return '#'+[1,3,5].map(function(i){return Math.round(parseInt(c.substr(i,2),16)*.62+[27,16,48][i>>1]*.38).toString(16).padStart(2,'0')}).join('')}
function paint(){var A=C[friend?a:mine],B=C[b>=0?b:mine];[['--a',A],['--a2',dark(A)],['--b',B],['--b2',dark(B)]].forEach(function(v){stage.style.setProperty(v[0],v[1])})}
function text(o,k){$('h').textContent=t.egg[k];$('p').textContent=t.egg[k+1];document.title=t.egg[k]+' · DateFly'}
function link(){return location.origin+'/egg/?a='+(friend?a:mine)+(b>=0?'&b='+b:'')}
function send(){var u=link(),m=t.egg[b>=0?13:12];$('said').textContent='';
if(navigator.share)navigator.share({text:m,url:u}).catch(function(e){if(e.name!=='AbortError')copy(m+' '+u)});else copy(m+' '+u)}
function copy(s){navigator.clipboard.writeText(s).then(function(){$('said').textContent=t.egg[4]},function(){$('said').textContent=link()})}
function hatched(){stage.classList.add('done');text(0,8);$('go').textContent=t.egg[10];$('go').hidden=false;$('go').onclick=send;$('again').hidden=false;$('app').hidden=false}
function hatch(){$('pick').hidden=true;$('go').hidden=true;paint();stage.classList.add('join');setTimeout(hatched,calm?0:1800)}
$('legend').textContent=t.egg[2];$('again').textContent=t.egg[11];$('again').href='/egg/?l='+l;
document.querySelectorAll('[data-t]').forEach(function(n){n.textContent=t[n.getAttribute('data-t')]});
$('home').href=l==='en'?'/#en':'/'+l+'/';
$('get').href=D.play.replace('LANG',l);
C.forEach(function(c,i){var n=document.createElement('label'),r=document.createElement('input'),d=document.createElement('i');r.type='radio';r.name='c';r.checked=i===mine;r.setAttribute('aria-label',t.egg[2]+' '+(i+1));r.onchange=function(){mine=i;paint()};d.style.setProperty('--c',c);n.append(r,d);$('colors').append(n)});
paint();$(friend?'ghost':'right').style.display='none';
if(b>=0){text(0,8);hatch()}
else if(friend){text(0,5);$('go').textContent=t.egg[7];$('go').onclick=function(){b=mine;history.replaceState(null,'','?a='+a+'&b='+b);hatch();$('h').focus()}}
else{text(0,0);$('go').textContent=t.egg[3];$('go').onclick=send}
$('main').style.visibility=''})()`;

export function eggPage({ T, langs, code, css, site, play, apple, birdSvg, e }) {
  // Left wing, left bill half and one crest feather take the first colour, the other side the second.
  const wing = (s, k, v) => s.replace(new RegExp(`(<g data-k="${k}">)([\\s\\S]*?</g>)`), (_, o, r) => o + r.replaceAll('#393172', `var(--${v}2)`).replaceAll('#4b4296', `var(--${v})`));
  const bird = wing(wing(birdSvg, 'wl', 'a'), 'wr', 'b')
    .replaceAll('#ff6b93', 'var(--a)').replaceAll('#c25274', 'var(--a2)').replaceAll('#7ccf4f', 'var(--b)').replaceAll('#609d41', 'var(--b2)')
    .replace('<svg ', '<svg class="bird" preserveAspectRatio="xMidYMid slice" ').trim();
  if (!/data-k="wl"><path[^>]*var\(--a2\)/.test(bird) || !/data-k="wr"><path[^>]*var\(--b2\)/.test(bird)) throw new Error('egg: bird.svg changed, colours not found');
  const data = JSON.stringify({ c: COLORS, play: play('LANG', 'egg'), t: Object.fromEntries(langs.map((l) => [l, { code: code(l), egg: T[l].egg, btn: T[l].btn, scan: T[l].scan, note: T[l].note, ios: T[l].ios, adult: T[l].adult }])) }).replace(/</g, '\\u003c');
  const t = T.en;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(t.egg[0])} · DateFly</title>
<meta name="description" content="${e(t.egg[1])}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#070b16">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DateFly">
<meta property="og:title" content="${e(t.egg[0])} 🥚">
<meta property="og:description" content="${e(t.egg[9])}">
<meta property="og:image" content="${site}/assets/egg.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(t.egg[0])}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="192x192" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="stylesheet" href="${css}">
<style>${CSS}</style>
</head>
<body>
<header><div class="wrap"><a id="home" href="/"><img class="logo" src="/assets/logo.webp" width="162" height="40" alt="DateFly"></a></div></header>
<main id="main" class="wrap eggpage" style="visibility:hidden">
  <h1 id="h" tabindex="-1" aria-live="polite"></h1>
  <p id="p"></p>
  <div class="stage" id="stage" aria-hidden="true">
    ${bird}
    <svg viewBox="-36 -30 72 60"><g class="shell"><g class="half l"><path d="${L}" fill="var(--a)"/><circle cx="-10" cy="6" r="2.600" fill="#1b1030" opacity=".22"/><circle cx="-8" cy="-7" r="1.700" fill="#1b1030" opacity=".22"/></g><g class="half r"><path id="ghost" class="ghost" d="${R}"/><g id="right"><path d="${R}" fill="var(--b)"/><circle cx="9" cy="-3" r="3" fill="#1b1030" opacity=".22"/><circle cx="7" cy="11" r="1.800" fill="#1b1030" opacity=".22"/></g></g></g></svg>
  </div>
  <fieldset id="pick"><legend id="legend"></legend><div class="colors" id="colors"></div></fieldset>
  <button type="button" class="btn" id="go"></button>
  <p class="said" id="said" role="status"></p>
  <a class="btn plain" id="again" href="/egg/" hidden></a>
  <section class="app" id="app" hidden>
    <a class="btn" data-play id="get" data-t="btn" href="${e(play('en', 'egg'))}"></a>
    <div class="scan"><img src="/assets/qr.svg" width="148" height="148" alt="dateflyapp.com/q"><p data-t="scan"></p></div>
    <div class="state"><p data-t="note"></p><p data-t="ios"></p></div>
    <p class="age"><b>18+</b> <span data-t="adult"></span></p>
  </section>
</main>
<noscript><p class="wrap">${e(t.egg[0])}. <a href="/">DateFly</a></p></noscript>
<script>var D=${data};${client.replace('APPLE', () => apple)}</script>
</body>
</html>
`;
}
