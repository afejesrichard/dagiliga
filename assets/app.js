/* Dagi Liga. No build step: data files in /data, this file draws them. See README.md. */
(() => {
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('dagi.' + k)); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('dagi.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const ordinal = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/* ---------- time ---------- */
// Basho days are Japanese days, whatever the visitor's clock says.
const jst = (day, time = '00:00') => new Date(`${day}T${time}:00+09:00`);
const DAY = 864e5;
const now = () => new Date();
const fmtDay = (d, opt = { day: 'numeric', month: 'long' }) => jst(d, '12:00').toLocaleDateString('en-GB', { ...opt, timeZone: 'Asia/Tokyo' });
const range = b => {
  const a = fmtDay(b.start, { day: 'numeric' }), z = fmtDay(b.end, { day: 'numeric', month: 'short' });
  return `${a} to ${z}`;
};
const bashoDay = b => Math.floor((now() - jst(b.start)) / DAY) + 1;
const state = b => { const d = bashoDay(b); return d < 1 ? 'next' : d > 15 ? 'done' : 'live'; };
const dayDate = (b, d, opt) => new Date(+jst(b.start, '12:00') + (d - 1) * DAY).toLocaleDateString('en-GB', { ...(opt || { weekday: 'short', day: 'numeric', month: 'short' }), timeZone: 'Asia/Tokyo' });

/* ---------- data ---------- */
const RANK_WORD = { Y: 'Yokozuna', O: 'Ōzeki', S: 'Sekiwake', K: 'Komusubi', M: 'Maegashira', J: 'Jūryō', Ms: 'Makushita', Sd: 'Sandanme', Jd: 'Jonidan', Jk: 'Jonokuchi' };
const RANK_KANJI = { Y: '横綱', O: '大関', S: '関脇', K: '小結' };
const splitRank = r => { const m = r.match(/^(Ms|Sd|Jd|Jk|[YOSKMJ])(\d*)$/); return { g: m[1], n: +m[2] || 0 }; };
const rankWords = r => { const { g, n } = splitRank(r); return RANK_WORD[g] + (n && g !== 'O' ? ' ' + n : ''); };
// Position on one ladder, so a move between sanyaku and maegashira still counts in ranks.
const ladder = r => { const { g, n } = splitRank(r); return { Y: 0, O: 1, S: 2, K: 3, M: 3 + n }[g]; };

const R = {}, byName = {};
Object.entries(RIKISHI_RAW).forEach(([id, line]) => {
  const f = line.split('|');
  const aw = f[11].split(',').map(Number);
  R[id] = byName[f[0]] = {
    id, name: f[0], img: `https://www.sumo.or.jp/img/sumo_data/rikishi/270x474/${f[1]}.jpg`,
    stable: f[2], from: f[3], real: f[4], born: f[5], h: +f[6], kg: +f[7], style: f[8], career: f[9], maku: f[10],
    yusho: aw[0], prizes: aw.slice(1, 4), kinboshi: aw[4],
    hist: f[12].split(' ').map((x, i) => {
      const [, side, rank, w, l, a] = x.match(/^([EW])([A-Za-z]+\d*)=(\d+)-(\d+)-?(\d*)$/);
      return { basho: RIKISHI_BASHOS[i], side, rank, w: +w, l: +l, a: +a || 0 };
    }),
    tech: f[13].split(', '),
  };
});
const last = r => r.hist[0];
const recText = h => `${h.w}-${h.l}${h.a ? '-' + h.a : ''}`;
const wins6 = r => r.hist.reduce((n, h) => n + h.w, 0);
const age = r => Math.floor((now() - new Date(r.born)) / (365.25 * DAY));

const M = Object.fromEntries(MANAGERS.map(m => [m.id, m]));
const byId = id => SEASON.bashos.find(b => b.id === id);
// The basho on show: the live one, else the next one coming, else the last. It must have a data file.
const target = SEASON.bashos.find(b => state(b) !== 'done') || SEASON.bashos[SEASON.bashos.length - 1];
const withFile = SEASON.bashos.filter(b => BASHO_FILES[b.id]);
const cur = BASHO_FILES[target.id] ? target : withFile[withFile.length - 1];
// Automatic results and scores, laid over the basho files. The page opens with the last ones this browser saw
// and does not wait for the network.
const BASE = { ...BASHO_FILES };
function applyLive(id, live) {
  BASHO_FILES[id] = Live.merge(BASE[id], live);
  // Someone new on Fantasizr shows up with their name there until they get a line in data/managers.js.
  Object.entries(BASHO_FILES[id].managers || {}).forEach(([m, name]) => { M[m] = M[m] || { id: m, name, short: name.split(' ')[0], color: '#90be6d' }; });
}
withFile.forEach(b => applyLive(b.id, store.get('live.' + SEASON.year + b.id, null)));
let file = BASHO_FILES[cur.id];

const banz = [];   // every makuuchi rikishi in rank order, with today's rank attached
file.banzuke.forEach(([rank, e, w]) => [['E', e], ['W', w]].forEach(([side, id]) => {
  if (!id) return;
  const r = R[id], was = last(r).rank;
  r.rank = rank; r.side = side; r.pos = banz.length;
  r.move = /^[YOSKM]\d*$/.test(was) ? ladder(was) - ladder(rank) : (r.maku === '0-0' ? 'debut' : 'back');
  banz.push(r);
}));
// Juryo wrestlers can visit for a day. They get a profile, but `low` instead of `rank`, so they stay out of the banzuke and the picks.
(file.juryo || []).forEach(([rank, e, w]) => [['E', e], ['W', w]].forEach(([side, id]) => { if (R[id]) { R[id].low = rank; R[id].side = side; } }));
const NAMES = banz.map(r => r.name);
const rankOf = n => (byName[n] && (byName[n].rank || byName[n].low)) || file.visitors[n] || '';
const moveHtml = r => {
  if (r.move === 'debut') return '<span class="mv new">debut</span>';
  if (r.move === 'back') return '<span class="mv new">back</span>';
  if (!r.move) return '';
  return `<span class="mv ${r.move > 0 ? 'up' : 'down'}" aria-label="${r.move > 0 ? 'up' : 'down'} ${Math.abs(r.move)}">${r.move > 0 ? '▲' : '▼'}${Math.abs(r.move)}</span>`;
};
const avatar = (r, cls = '') => `<span class="av ${cls}" aria-hidden="true"><i>${esc(r.name.slice(0, 2))}</i>${r.img ? `<img src="${r.img}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span>`;
document.addEventListener('error', e => { if (e.target.matches && e.target.matches('.av img')) e.target.remove(); }, true);

/* ---------- preferences ---------- */
let four = store.get('four.' + cur.id, []).filter(id => R[id] && R[id].rank);
// Nothing is spoiled: a result only shows for days this visitor has marked as watched, or bouts they opened one by one.
// { days: { 5: 21 }, bouts: { 6: ['Onosato'] } }: the number of results a day had when it was marked, and the east side
// of each opened bout. If more results land on a marked day, it counts as unwatched again until marked anew.
const WATCH_KEY = 'watched.' + SEASON.year + cur.id;
const marks = { days: {}, bouts: {}, ...store.get(WATCH_KEY, {}) };
const saveMarks = () => store.set(WATCH_KEY, marks);
const decided = d => (file.bouts[d] || []).filter(b => b[3]).length;
const isOpen = (b, d) => !!b[3] && (watched(d) || (marks.bouts[d] || []).includes(b[0]));
const watched = d => decided(d) > 0 && (marks.days[d] >= decided(d));
// Everything that adds days up (records, the race, points) stops before the first day not watched yet.
const watchedTo = () => { let d = 0; while (watched(d + 1)) d++; return d; };
const behind = () => watchedTo() < Yusho.lastDay(file);
function mark(d) { marks.days[d] = decided(d); delete marks.bouts[d]; }
function markTo(d) { for (let k = 1; k <= d; k++) if (decided(k)) mark(k); saveMarks(); }
function openBout(d, east) {
  const list = marks.bouts[d] = [...(marks.bouts[d] || []), east];
  const all = file.bouts[d];
  if (all.every(b => b[3] && list.includes(b[0]))) { mark(d); toast(`That was day ${d}. Records now include it.`); }
  saveMarks();
}
const saveFour = () => store.set('four.' + cur.id, four);

/* ---------- season maths ---------- */
// Points of the basho on now are results too: they count up to the last day watched.
const pointsTo = b => b === cur ? watchedTo() : 15;
const hiddenPoints = () => Object.values(file.daily).some(d => d.length > watchedTo());
function seasonNow() {
  const season = { year: SEASON.year, bashos: SEASON.bashos.map(b => b.id), results: {}, notes: {} };
  withFile.forEach(b => {
    const f = BASHO_FILES[b.id];
    Object.entries(f.daily).forEach(([m, all]) => {
      const days = all.slice(0, pointsTo(b));
      if (!days.length) return;
      const e = season.results[m] || (season.results[m] = { scores: {}, teams: {} });
      e.scores[b.id] = days.reduce((a, x) => a + (x || 0), 0);
    });
    Object.entries(f.teams).forEach(([m, t]) => { if (season.results[m]) season.results[m].teams[b.id] = t; });
  });
  return season;
}
const seasons = () => [seasonNow(), ...PAST_SEASONS];
const leagueNote = () => !hiddenPoints() ? '' : `<div class="empty-box"><h2>${watchedTo() ? `Points after day ${watchedTo()}` : cur.name + ' points are hidden'}</h2><p>${watchedTo() ? 'Newer ones stay hidden until you mark those days as watched.' : 'They show up as you mark days as watched under Bouts.'}</p><button class="btn sm" data-act="show-all">Show everything so far</button></div>`;
const total = e => Object.values(e.scores).reduce((a, x) => a + x, 0);
const placeIn = (list, v, get) => 1 + list.filter(x => get(x) > v).length;

function table(season) {
  const rows = Object.entries(season.results).map(([id, e]) => ({ id, m: M[id], ...e, total: total(e), played: Object.keys(e.scores).length }));
  rows.sort((a, b) => b.total - a.total || a.m.name.localeCompare(b.m.name));
  const held = season.bashos.filter(b => rows.some(r => r.scores[b] !== undefined));
  rows.forEach(r => {
    r.place = placeIn(rows, r.total, x => x.total);
    r.avg = r.played ? r.total / r.played : 0;
    // Same formula as in 2026: missing a basho costs something, but less than a bad one would.
    r.rating = held.length ? r.avg * (0.7 + 0.3 * r.played / held.length) : 0;
    r.places = {};
    held.forEach(b => { if (r.scores[b] !== undefined) r.places[b] = placeIn(rows.filter(x => x.scores[b] !== undefined), r.scores[b], x => x.scores[b]); });
    r.titles = Object.values(r.places).filter(p => p === 1).length;
  });
  return { rows, held };
}
// A basho only counts as won once it is over.
const finished = (season, b) => season.year !== SEASON.year || state(byId(b)) === 'done';

function allTime() {
  const acc = {};
  seasons().forEach(s => {
    const { rows, held } = table(s);
    const over = held.length === 6 && held.every(b => finished(s, b));
    rows.forEach(r => {
      const a = acc[r.id] || (acc[r.id] = { id: r.id, m: r.m, total: 0, played: 0, titles: 0, sake: 0, best: 0 });
      a.total += r.total; a.played += r.played;
      a.titles += Object.entries(r.places).filter(([b, p]) => p === 1 && finished(s, b)).length;
      a.best = Math.max(a.best, ...Object.values(r.scores));
      if (over && r.place === 1) a.sake++;
    });
  });
  const rows = Object.values(acc).sort((a, b) => b.total - a.total);
  rows.forEach(r => { r.place = placeIn(rows, r.total, x => x.total); r.avg = r.total / r.played; });
  return rows;
}

/* ---------- install on a phone ---------- */
// Android browsers hand over an install prompt we can open from our own button.
// iPhones have no such thing, and in-app browsers cannot install at all: those get instructions.
const UA = navigator.userAgent;
const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|; wv\)/.test(UA) || (IOS && !/Safari\//.test(UA));
const isPhone = matchMedia('(pointer: coarse)').matches;
const isApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installEvent = null;
const canInstall = () => isPhone && !isApp && !store.get('installed', false);
// Closing the card on the home page hides it for three months. The button under More stays.
const cardHidden = () => { const t = new Date(store.get('install.closed', 0)); t.setMonth(t.getMonth() + 3); return now() < t; };
addEventListener('beforeinstallprompt', e => {
  if (!isPhone) return;
  e.preventDefault();
  installEvent = e;
  // The browser only offers this when the app is not there, so an old "installed" mark is out of date.
  store.set('installed', false);
});
addEventListener('appinstalled', () => { installEvent = null; store.set('installed', true); hideInstall(); toast('Dagi Liga is on your home screen'); });
function hideInstall() { document.querySelectorAll('.install').forEach(el => el.remove()); }
async function install() {
  if (installEvent) {
    const e = installEvent; installEvent = null;   // each prompt can be used once
    try { await e.prompt(); return; } catch (x) { /* fall through to the instructions */ }
  }
  const share = '<svg viewBox="0 0 24 24" role="img" aria-label="Share icon"><path d="M12 15V3M8 7l4-4 4 4M8 11H5v10h14V11h-3"/></svg>';
  const steps = IN_APP ? [
    ['Open the page in your browser', `This app's built-in browser cannot install it. Look for "Open in ${IOS ? 'Safari' : 'Chrome'}" in its menu, or copy the link and paste it there.`],
    ['Tap Install again', 'The button is on the home page and under More.'],
  ] : IOS ? [
    [`Tap Share ${share}`, 'It is in the browser bar. If you cannot see it, tap the three dots first.'],
    ['Choose "Add to Home Screen"', 'You may need to scroll down the list.'],
    ['Tap Add', 'If you see "Open as Web App", leave it switched on.'],
  ] : [
    ['Open the browser menu', 'Usually the three dots next to the address.'],
    ['Choose "Install app" or "Add to Home screen"', 'The name depends on your browser.'],
    ['Confirm', 'The icon then appears with your other apps.'],
  ];
  openSheet(`<h2 id="sheet-title">Install Dagi Liga</h2><ol class="steps one">${steps.map(([t, d]) => `<li><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
  ${IN_APP ? '<div class="btns"><button class="btn main" data-act="copy-site">Copy the link</button></div>' : ''}`);
}
async function copySite() {
  const url = location.origin + location.pathname;
  try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { prompt('Copy this link', url); }
}

/* ---------- latest day ---------- */
const postedDays = () => Object.keys(file.bouts).map(Number).sort((a, b) => a - b);
// The last day with results. It stays there overnight: the next day only takes over with its first result.
const latestDay = () => Yusho.lastDay(file) || postedDays()[0] || null;
// Where this visitor should go on: the first day not watched, if they keep track at all.
const nextToWatch = () => watchedTo() && behind() ? watchedTo() + 1 : null;
function latestButtons() {
  const d = latestDay(); if (!d) return '';
  const next = nextToWatch(), played = Yusho.lastDay(file) > 0, which = cur === target ? '' : cur.name + ' ';
  const main = state(target) === 'next' && cur === target ? '' : ' main';
  if (next && next < d) return `<a class="btn${main}" href="#bouts/${next}">${which}Go on with day ${next}</a>
        <a class="btn" href="#bouts/${d}">Latest, day ${d}</a>`;
  return `<a class="btn${main}" href="#bouts/${d}">${which}Day ${d} ${played ? 'results' : 'bouts'}</a>
        ${played && file.bouts[d + 1] ? `<a class="btn" href="#bouts/${d + 1}">Day ${d + 1} bouts</a>` : ''}`;
}

/* ---------- home ---------- */
const TASSELS = '<span class="fusa g"></span><span class="fusa r"></span><span class="fusa w"></span><span class="fusa k"></span>';
// The ring from above: twenty bales, with the four that sit one bale's width further out.
const RING = (() => {
  let s = '';
  for (let i = 0; i < 20; i++) {
    const a = i * 18, out = i % 5 === 0 ? 187 : 176;
    s += `<rect x="${200 - 24}" y="${200 - out - 8}" width="48" height="16" rx="8" transform="rotate(${a} 200 200)"/>`;
  }
  return `<svg class="ring" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="206" class="mound"/><circle cx="200" cy="200" r="168" class="clay"/><g class="bales">${s}</g><g class="lines"><rect x="82" y="150" width="9" height="100"/><rect x="309" y="150" width="9" height="100"/></g></svg>`;
})();

function heroState() {
  const b = target, s = state(b);
  if (s === 'live') {
    const d = bashoDay(b);
    return { big: d, small: 'of 15 days', title: `${b.name} is on`, live: true };
  }
  if (s === 'next') return { count: true, title: `${b.name} starts ${fmtDay(b.start)}` };
  return { big: '終', small: 'season over', title: `That was ${SEASON.year}` };
}
function countParts() {
  const ms = Math.max(0, jst(target.start) - now());
  return { d: Math.floor(ms / DAY), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60 };
}
function tick() {
  const el = $('#count'); if (!el) return;
  const c = countParts();
  $('b', el).textContent = c.d;
  $('span', el).textContent = c.d === 1 ? 'day to go' : 'days to go';
  $('small', el).textContent = `${c.h} h ${String(c.m).padStart(2, '0')} min`;
  if (state(target) !== 'next') location.reload();
}

// News that gives away something from the basho on show waits until this visitor has watched that far.
const newsNow = () => NEWS.filter(n => R[n.id] && !(n.after && n.after[0] === cur.id && watchedTo() < n.after[1]))
  .sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
const newsList = list => `<ul class="news">${list.map(n => `<li><button data-r="${n.id}" aria-label="${esc(R[n.id].name)}, profile">${avatar(R[n.id], 'lg')}</button><button class="story" data-news="${NEWS.indexOf(n)}"><strong>${esc(n.title)}</strong><span>${esc(n.text)}</span><time datetime="${n.date}">${fmtDay(n.date)}</time></button></li>`).join('')}</ul>`;

/* ---------- glossary ---------- */
// Spelling as written -> entry. Longer spellings first, so that "winning record" is not cut short by a shorter word.
const TERMS = new Map(GLOSSARY.filter(g => !EVERYDAY.includes(g[0])).flatMap(g => [g[0], ...g.slice(2)].map(w => [w.toLowerCase(), g])));
const TERM_RE = new RegExp(`(?<![\\p{L}])(${[...TERMS.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}])`, 'giu');
// Escapes the text and marks each term once; `seen` is shared by the texts of one pop-up.
const withTerms = (text, seen) => text.split(TERM_RE).map((t, i) => {
  const g = i % 2 && TERMS.get(t.toLowerCase());
  if (!g || seen.has(g)) return esc(t);
  seen.add(g);
  return `<button class="term" data-term="${GLOSSARY.indexOf(g)}" aria-expanded="false">${esc(t)}</button>`;
}).join('');
let termOn = null;
function hideTerm() { if (!termOn) return false; termOn.setAttribute('aria-expanded', 'false'); termOn = null; const t = $('.tip', sheet); if (t) t.remove(); return true; }
function showTerm(b) {
  const was = termOn; hideTerm(); if (was === b) return;
  const [word, text] = GLOSSARY[b.dataset.term], tip = document.createElement('div');
  tip.className = 'tip'; tip.setAttribute('role', 'status');
  sheet.append(tip);
  tip.innerHTML = `<strong>${esc(word)}</strong> ${esc(text)}`;
  // Under the word, or above it when there is no room, and never past the edge of the screen.
  const at = b.getClientRects()[0], w = tip.offsetWidth, h = tip.offsetHeight, below = at.bottom + 8 + h < innerHeight - 8;
  tip.style.left = Math.max(12, Math.min(at.left + at.width / 2 - w / 2, document.documentElement.clientWidth - w - 12)) + 'px';
  tip.style.top = (below ? at.bottom + 8 : at.top - h - 8) + 'px';
  termOn = b; b.setAttribute('aria-expanded', 'true');
}

function story(n) {
  const seen = new Set(), body = n.more.map(p => `<p>${withTerms(p, seen)}</p>`).join(''), title = withTerms(n.title, seen);
  openSheet(`<h2 id="sheet-title">${title}</h2><p class="cap">${fmtDay(n.date)}</p>
  <div class="prose">${body}</div>
  <div class="btns"><button class="btn" data-r="${n.id}">${avatar(R[n.id])}${esc(R[n.id].name)}'s profile</button></div>
  <p class="cap">Source: <a href="${esc(n.src)}" target="_blank" rel="noopener">${esc(new URL(n.src).hostname.replace('www.', ''))}</a></p>`);
}
const HOME_NEWS = 5;   // the front page stays short, everything else is on #news
function newsPage() {
  return `<div class="wrap page"><a class="more" href="#home">← Home</a><h1>News</h1>${newsList(newsNow())}</div>`;
}

function home() {
  const news = newsNow();
  const h = heroState(), hasFile = !!BASHO_FILES[target.id], f = BASHO_FILES[target.id] || {};
  const open = state(target) === 'next';
  const champSeason = seasons().find(s => { const t = table(s); return t.held.length === 6 && t.held.every(b => finished(s, b)); });
  const champ = champSeason && table(champSeason).rows[0];
  const joined = Object.keys(f.teams || {});
  const ringText = h.count
    ? '<div class="ring-text" id="count" role="timer" aria-live="off"><b></b><span></span><small></small></div>'
    : `<div class="ring-text"><b>${h.big}</b><span>${h.small}</span></div>`;
  return `
<section class="hero">
  <div class="tassels" aria-hidden="true">${TASSELS}</div>
  <div class="hero-in">
    <div class="hero-text">
      <h1>${esc(h.title)}</h1>
      <p>${esc(target.venue)}, ${target.city}. ${range(target)}.</p>
      <div class="btns">
        ${open && f.joinUrl ? `<a class="btn main" href="${esc(f.joinUrl)}" target="_blank" rel="noopener">Join on Fantasizr</a>` : ''}
        ${latestButtons()}
        ${f.leagueUrl ? `<a class="btn" href="${esc(f.leagueUrl)}" target="_blank" rel="noopener">Open the league</a>` : ''}
      </div>
    </div>
    <div class="ring-box">${RING}${ringText}</div>
  </div>
</section>

<div class="wrap">
  ${canInstall() && !cardHidden() ? `
  <section class="install card">
    <img src="assets/icon-192.png" alt="" width="52" height="52">
    <div><h2>Keep it on your phone</h2><p>Opens like an app, from its own icon.</p></div>
    <div class="btns"><button class="btn main sm" data-act="install">Install</button></div>
    <button class="x" data-act="install-close" aria-label="Hide this for three months"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </section>` : ''}
  ${open && hasFile ? `
  <section>
    <h2>Before the first bout</h2>
    <ol class="steps">
      <li><div><h3>Join the league</h3><p>The new season has its own league, so last year's team does not carry over. ${joined.length ? `On board so far: ${joined.map(m => esc(M[m].short)).join(', ')}.` : ''}</p></div></li>
      <li><div><h3>Pick your four</h3><p>Browse the <a href="#banzuke">January banzuke</a>, keep a shortlist and send it to the group chat.</p></div></li>
      <li><div><h3>Enter them on Fantasizr</h3><p>The shortlist here is only a notebook. Points count for the line-up saved on Fantasizr.</p></div></li>
    </ol>
  </section>` : ''}

  ${news.length ? `
  <section>
    <h2>Latest news</h2>
    ${newsList(news.slice(0, HOME_NEWS))}
    ${news.length > HOME_NEWS ? '<a class="more" href="#news">See all news</a>' : ''}
  </section>` : ''}

  <section>
    <h2>Road to the sake</h2>
    <p class="lead">Six basho, points add up, and the bottle is handed over on ${fmtDay(SEASON.bashos[5].end)}.</p>
    <ol class="flags">${SEASON.bashos.map(b => {
      const s = state(b), t = seasonNow().results, best = Object.entries(t).filter(([, e]) => e.scores[b.id] !== undefined).sort((x, y) => y[1].scores[b.id] - x[1].scores[b.id])[0];
      return `<li class="${b === target && s !== 'done' ? 'now' : s}"><span class="flag" lang="ja" aria-hidden="true">${b.kanji}</span><strong>${b.name}</strong><span>${range(b)}</span><span>${b.city}</span>${s === 'done' && best ? `<em>${esc(M[best[0]].short)} won</em>` : ''}</li>`;
    }).join('')}</ol>
    <a class="more" href="data/dagi-liga-2027.ics" download>Add all six to your calendar</a>
  </section>

  ${champ ? `
  <section class="champ">
    <div><h2>${esc(champ.m.name)} holds the sake</h2>
    <p>${champSeason.year} champion on ${champ.total} points, with ${plural(champ.titles, 'basho title')}.</p></div>
    <a class="btn" href="${champSeason.url || '#league'}">Look back at ${champSeason.year}</a>
  </section>` : ''}
</div>`;
}

/* ---------- banzuke ---------- */
const FILTERS = {
  all: ['Everyone', () => true],
  sanyaku: ['Sanyaku', r => !r.rank.startsWith('M')],
  new: ['New and back', r => typeof r.move === 'string'],
  up: ['Moving up', r => r.move > 0],
  kin: ['Kinboshi hunters', r => r.rank.startsWith('M') && r.kinboshi >= 3],
  four: ['My four', r => four.includes(r.id)],
};
const SORTS = {
  rank: ['Rank', r => -r.pos, r => ''],
  form: ['Wins, last basho', r => last(r).w, r => recText(last(r))],
  year: ['Wins, last six', wins6, r => plural(wins6(r), 'win')],
  kg: ['Weight', r => r.kg, r => r.kg + ' kg'],
  young: ['Youngest', r => +new Date(r.born), r => age(r) + ' yrs'],
};
const view = { q: '', filter: 'all', sort: 'rank' };
let shared = null;

const cell = (id, side) => {
  if (!id) return '<span class="cell empty"></span>';
  const r = R[id];
  return `<button class="cell ${side}${four.includes(r.id) ? ' mine' : ''}" data-r="${r.id}">${avatar(r)}<span class="who"><strong>${r.name}</strong><span>${recText(last(r))} ${moveHtml(r)}</span></span></button>`;
};
function banzukeBody() {
  const q = view.q.trim().toLowerCase();
  if (!q && view.filter === 'all' && view.sort === 'rank') {
    return `<div class="sheet-head" aria-hidden="true"><span>East</span><span></span><span>West</span></div>
    <div class="bz">${file.banzuke.map(([rank, e, w]) => {
      const { g, n } = splitRank(rank);
      return `<div class="bz-row g-${g}">${cell(e, 'e')}<span class="rk"><span class="sr">${rankWords(rank)}</span><span aria-hidden="true" ${RANK_KANJI[g] ? 'lang="ja"' : ''}>${RANK_KANJI[g] || 'M' + n}</span></span>${cell(w, 'w')}</div>`;
    }).join('')}</div>`;
  }
  const [, key, val] = SORTS[view.sort];
  const list = banz.filter(FILTERS[view.filter][1])
    .filter(r => !q || [r.name, r.stable, r.from, r.real, rankWords(r.rank)].some(x => x.toLowerCase().includes(q)))
    .sort((a, b) => key(b) - key(a) || a.pos - b.pos);
  if (!list.length) return `<p class="empty">${view.filter === 'four' && !four.length ? 'You have not picked anyone yet. Open a rikishi and add him to your four.' : 'Nobody matches that. Try a ring name, a stable or a country.'}</p>`;
  return `<ul class="list">${list.map(r => `<li><button class="row${four.includes(r.id) ? ' mine' : ''}" data-r="${r.id}">${avatar(r)}<span class="who"><strong>${r.name} ${moveHtml(r)}</strong><span>${rankWords(r.rank)} ${r.side === 'E' ? 'east' : 'west'}, ${r.stable}, ${r.from}</span></span><span class="val">${val(r) || recText(last(r))}</span></button></li>`).join('')}</ul>`;
}
function banzuke() {
  const chips = Object.entries(FILTERS).map(([k, [label]]) => `<button class="chip" data-filter="${k}" aria-pressed="${view.filter === k}">${label}</button>`).join('');
  return `<div class="wrap page">
  <h1>${cur.name} banzuke</h1>
  <p class="lead">Published ${fmtDay(cur.banzuke)}. Under each name: the ${last(banz[0]).basho} record and the move since then. Tap a rikishi for the profile, then the picture there for the full photo.</p>
  ${shared ? `<div class="note shared"><p><strong>Someone sent you their four:</strong> ${shared.map(id => R[id].name).join(', ')}.</p><button class="btn sm" data-act="take-shared">Use as my four</button> <button class="btn sm" data-act="drop-shared">Dismiss</button></div>` : ''}
  <div class="tools">
    <input type="search" id="q" placeholder="Search name, stable or country" aria-label="Search rikishi" value="${esc(view.q)}" autocomplete="off">
    <label class="sel"><span>Sort by</span><select id="sort">${Object.entries(SORTS).map(([k, [l]]) => `<option value="${k}"${view.sort === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <div class="chips" role="group" aria-label="Filter">${chips}</div>
  </div>
  <div id="bz-body">${banzukeBody()}</div>
  <p class="src">Rankings and profiles: <a href="https://sumo.or.jp/EnHonbashoBanzuke/index/" target="_blank" rel="noopener">Nihon Sumo Kyokai</a>.</p>
</div>`;
}

/* ---------- my four ---------- */
function tray() {
  const el = $('#tray'), on = route().page === 'banzuke' && four.length > 0;
  el.hidden = !on;
  document.body.classList.toggle('has-tray', on);
  if (!on) return;
  el.innerHTML = `<div class="tray-in"><div class="slots">${[0, 1, 2, 3].map(i => four[i]
    ? `<button data-r="${four[i]}" aria-label="${R[four[i]].name}">${avatar(R[four[i]])}</button>` : '<span class="slot" aria-hidden="true"></span>').join('')}</div>
    <span class="tray-t">${four.length === 4 ? 'Your four' : `${four.length} of 4 picked`}</span>
    <button class="btn sm main" data-act="share">Share</button></div>`;
}
function toggleFour(id) {
  const n = R[id].name;
  if (four.includes(id)) { four = four.filter(x => x !== id); toast(`${n} is off your four`); }
  else if (four.length === 4) { toast('Four is the limit. Remove someone first.'); return false; }
  else { four.push(id); toast(`${n} is in your four`); }
  saveFour(); return true;
}
async function shareFour() {
  const url = `${location.origin}${location.pathname}#banzuke/${four.join('.')}`;
  const text = `My ${plural(four.length, 'pick')} for ${cur.name} ${SEASON.year}: ${four.map(id => R[id].name).join(', ')}`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); } catch (e) { /* closed */ } return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Copied. Paste it into the chat.'); }
  catch (e) { prompt('Copy this link', url); }
}
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; clearTimeout(toastT);
  // A popover sits above the open rikishi sheet; hide and show again to stay on top.
  if (el.showPopover) { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); }
  toastT = setTimeout(() => { if (el.hidePopover) el.hidePopover(); el.textContent = ''; }, 2400); }

/* ---------- rikishi sheet ---------- */
const sheet = $('#sheet');
sheet.addEventListener('cancel', e => { if (hideTerm()) e.preventDefault(); });   // Esc closes the explanation first, then the sheet
sheet.addEventListener('scroll', () => hideTerm());
sheet.addEventListener('close', () => hideTerm());
function openSheet(html, cls = '') { hideTerm(); sheet.className = `sheet ${cls}`; sheet.innerHTML = `<button class="x" data-act="close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${html}`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
function rikishi(id) {
  const r = R[id], mine = four.includes(id), qa = RIKISHI_QA[id];
  const i = r.pos, prev = banz[i - 1], next = banz[i + 1];
  const awards = [[r.yusho, 'top-division title'], [r.prizes[0], 'outstanding performance prize'], [r.prizes[1], 'fighting spirit prize'], [r.prizes[2], 'technique prize']].filter(a => a[0]).map(a => plural(a[0], a[1]));
  if (r.kinboshi) awards.push(r.kinboshi + ' kinboshi');
  const facts = [['Stable', r.stable], ['From', r.from], ['Age', `${age(r)}`], ['Size', `${r.h} cm, ${r.kg} kg`], ['Style', r.style], ['Career', r.career], ['Makuuchi', r.maku], ['Real name', r.real]];
  openSheet(`
  <div class="p-top"><button class="face" data-photo="${id}" aria-label="Full photo of ${r.name}">${avatar(r, 'xl')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6"/></svg></button><div>
    <h2 id="sheet-title">${r.name}</h2>
    <p>${rankWords(r.rank || r.low)} ${r.side === 'E' ? 'east' : 'west'} ${r.rank ? moveHtml(r) : ''}</p>
    ${!r.rank ? '<p>Visiting from jūryō, so not on the makuuchi banzuke.</p>' : `<button class="btn main sm" data-four="${id}" aria-pressed="${mine}">${mine ? 'Remove from my four' : 'Add to my four'}</button>`}</div></div>
  ${thisBasho(id)}
  <h3>Last six basho</h3>
  <ul class="form">${[...r.hist].reverse().map(h => {
    const n = h.w + h.l + h.a;
    return `<li><span class="bar" aria-hidden="true"><i style="height:${h.w / n * 100}%"></i></span><b>${recText(h)}</b><span>${h.basho}</span><span>${h.rank}</span></li>`;
  }).join('')}</ul>
  <p class="cap">Bars show the share of bouts won. The third number is days absent.</p>
  ${awards.length ? `<h3>Honours</h3><p>${awards.join(', ')}.</p>` : ''}
  <h3>Profile</h3>
  <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <h3>How he wins</h3><p>${r.tech.join(', ')} in the last six basho.</p>
  ${qa ? `<details><summary>Interview</summary><dl class="qa">${QA_LABELS.map((l, k) => qa[k] && qa[k] !== '—' ? `<div><dt>${esc(l)}</dt><dd>${esc(qa[k])}</dd></div>` : '').join('')}</dl></details>` : ''}
  <div class="pn">${prev ? `<button class="btn sm" data-r="${prev.id}">← ${prev.name}</button>` : '<span></span>'}${next ? `<button class="btn sm" data-r="${next.id}">${next.name} →</button>` : ''}</div>`);
}

// The basho on now, bout by bout. A result like any other, so it follows the switch.
function thisBasho(id) {
  const last = Math.max(0, ...postedDays()), to = watchedTo(), name = R[id].name, rows = [];
  for (let d = 1; d <= last; d++) {
    const list = file.bouts[d]; if (!list) continue;
    const b = list.find(x => x[0] === name || x[1] === name);
    if (!b) { if (R[id].rank) rows.push(`<li><span>Day ${d}</span><span>No bout</span><b>–</b><span></span></li>`); continue; }
    const east = b[0] === name, open = isOpen(b, d), won = b[3] === (east ? 'e' : 'w');
    rows.push(`<li><span>Day ${d}</span><span>${esc(east ? b[1] : b[0])}</span><b>${open ? (won ? 'Won' : 'Lost') : ''}</b><span>${open ? esc(b[4] || '') : b[3] ? 'not watched' : 'to come'}</span></li>`);
  }
  if (!rows.length) return '';
  const rec = R[id].rank && to ? recText(Yusho.records(file, to, NAMES)[name]) : '';
  return `<h3>${cur.name} ${SEASON.year}</h3>${rec ? `<p><strong>${rec}</strong> after day ${to}</p>` : ''}<ul class="mlist now">${rows.join('')}</ul>`;
}

// The whole JSA portrait. Opens from the picture in the profile.
function photo(id) {
  const r = R[id], prev = banz[r.pos - 1], next = banz[r.pos + 1];
  openSheet(`
  <h2 id="sheet-title">${r.name}</h2>
  <p>${rankWords(r.rank || r.low)} ${r.side === 'E' ? 'east' : 'west'}, ${r.h} cm, ${r.kg} kg</p>
  <div class="photo"><img src="${r.img}" alt="${r.name}, full-length portrait" width="270" height="474" referrerpolicy="no-referrer"></div>
  <div class="pn"><button class="btn sm" ${prev ? `data-photo="${prev.id}" aria-label="Previous: ${prev.name}"` : 'disabled aria-label="Previous"'}>←</button><button class="btn main sm" data-r="${id}">Back to profile</button><button class="btn sm" ${next ? `data-photo="${next.id}" aria-label="Next: ${next.name}"` : 'disabled aria-label="Next"'}>→</button></div>`, 'big');
  $('.photo img', sheet).addEventListener('error', e => { e.target.parentNode.innerHTML = '<p>The photo could not be loaded from sumo.or.jp. Please try again later.</p>'; });
}

/* ---------- bouts ---------- */
let day = null;
const pickers = (name, d) => Object.entries(file.lineups).filter(([, days]) => {
  for (let k = d; k >= 1; k--) if (days[k]) return days[k].includes(name);
  return false;
}).map(([m]) => M[m].short);
const names = list => list.length < 3 ? list.join(' and ') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
const tag = (n, d) => { const p = pickers(n, d); return p.length ? ` <span class="pick">${p.map(esc).join(', ')}</span>` : ''; };

function raceHtml() {
  const through = watchedTo();
  // For the race, later bouts are drawn but not decided.
  const known = { ...file, bouts: Object.fromEntries(Object.entries(file.bouts).map(([d, l]) => [d, d <= through ? l : l.map(b => [b[0], b[1], b[2], ''])])) };
  const m = Yusho.math(known, through, NAMES);
  if (!m) return '';
  const wd = r => `${r.name}${tag(r.name, Math.min(15, through + 1))}`;
  const some = rows => rows.length <= 6 ? rows.map(wd).join(', ')
    : (() => { const mine = rows.filter(r => pickers(r.name, Math.min(15, through + 1)).length), rest = rows.filter(r => !mine.includes(r));
        return `${mine.map(wd).join(', ')}<details><summary>${mine.length ? 'and ' : ''}${rest.length} ${mine.length ? 'others' : 'rikishi'}</summary>${rest.map(wd).join(', ')}</details>`; })();
  const packs = [];
  m.rows.forEach(r => { const p = packs[packs.length - 1]; if (p && p[0].w === r.w && p[0].l === r.l) p.push(r); else packs.push([r]); });
  const prev = Yusho.records(file, through - 1, NAMES);
  const dropped = p => m.rows.filter(r => prev[r.name].w === p[0].w - 1 && prev[r.name].l === p[0].l && r.l > prev[r.name].l);
  const who = m.leaders.length > 3 ? `the ${m.leaders.length} co-leaders` : names(m.leaders.map(r => r.name));
  const Who = who[0].toUpperCase() + who.slice(1), many = m.leaders.length > 1;
  const need = n => plural(n, 'more win');
  const lines = [];
  if (m.left > 0) {
    if (m.showdown && m.left === 1 && m.leaders.length === 2) lines.push(`${names(m.showdown)} meet on the last day, and the winner takes the yūshō. No playoff is possible.`);
    else if (m.clinch === 0) lines.push(`${Who} has clinched it.`);
    else if (m.clinch > m.left) lines.push(`Nobody can clinch alone yet. ${many ? 'Each of ' + who : Who} needs ${need(m.share)} to be sure of at least a playoff.`);
    else lines.push(`${Who} takes it outright with ${need(m.clinch)}${m.share ? `, and ${m.share} is enough for at least a playoff` : ', and is already sure of at least a playoff'}.`);
    if (m.alive.length === m.total) lines.push(`All ${m.total} can still win it.`);
    else {
      const byNeed = {};
      m.outright.forEach(r => { const k = r.w + m.left - m.lead - 1; (byNeed[k] = byNeed[k] || []).push(r); });
      Object.keys(byNeed).map(Number).sort((a, b) => b - a).forEach(k => lines.push(`Must win out while ${who} ${many ? 'win' : 'wins'} ${k === 0 ? 'none' : 'no more than ' + k} of the last ${m.left}: ${some(byNeed[k])}`));
      if (m.playoffOnly.length) lines.push(`Can reach a playoff at best: ${some(m.playoffOnly)}`);
      lines.push(`${m.alive.length} of ${m.total} are still in it.`);
    }
  } else if (file.playoff) lines.push(`${file.playoff.winner} beat ${file.playoff.loser} in the playoff by ${file.playoff.kimarite}.`);
  return `<section class="race"><h2>Yūshō race</h2><p class="lead">After day ${through}${m.left ? `, ${m.left} to go` : ', final'}.</p>
  <ul class="packs">${packs.slice(0, 3).map((p, i) => { const out = dropped(p), dead = p[0].w + m.left < m.floor;
    return `<li class="${dead ? 'dead' : ''}"><b>${p[0].w}-${p[0].l}</b><div>${some(p)}${out.length ? `<span class="out">Lost today: ${out.map(r => r.name).join(', ')}</span>` : ''}</div></li>`; }).join('')}</ul>
  ${lines.length ? `<h3>${m.left ? 'What can still happen' : 'How it ended'}</h3><ul class="plain">${lines.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}</section>`;
}
function boutCard(b, d, rec, next) {
  const [e, w, h2h, win, kim, note] = b, hide = !isOpen(b, d);
  const side = (n, s) => {
    const r = byName[n] || { name: n }, c = hide || !win ? '' : win === s ? ' won' : ' lost', x = (rec && rec[n]) || { w: 0, l: 0, a: 0 };
    const inner = `${avatar(r)}<span class="who"><strong>${esc(n)}</strong><span>${[rankOf(n), !rec || !r.rank ? '' : recText(x)].filter(Boolean).join(', ')}</span>${tag(n, d)}</span>`;
    return r.rank || r.low ? `<button class="cell ${s}${c}" data-r="${r.id}">${inner}</button>` : `<span class="cell ${s}${c}">${inner}</span>`;
  };
  return `<li class="bout${next ? ' next' : ''}">${next ? '<p class="up">Up next</p>' : ''}${side(e, 'e')}<span class="mid">${win && !hide ? `<b>${win === 'e' ? '◀' : '▶'}</b><span class="sr">${esc(win === 'e' ? e : w)} won</span><span>${esc(kim || '')}</span>` : `<b>${esc(h2h || '0-0')}</b><span>head to head</span>${win ? `<button class="open" data-open="${esc(e)}" aria-label="Show the result of ${esc(e)} against ${esc(w)}">Result</button>` : ''}`}</span>${side(w, 'w')}${note && !hide ? `<p>${esc(note)}</p>` : ''}</li>`;
}
let order = store.get('order', 'fought');
function bouts() {
  const posted = postedDays(), to = watchedTo();
  if (day === null || !file.bouts[day]) day = nextToWatch() || latestDay();
  const strip = `<div class="days" role="group" aria-label="Day">${Array.from({ length: 15 }, (_, i) => i + 1).map(d =>
    `<button data-day="${d}" ${file.bouts[d] ? '' : 'disabled'} aria-pressed="${d === day}"><b>${d}</b><span>${watched(d) ? '<svg viewBox="0 0 24 24" role="img" aria-label="Watched"><path d="M5 13l4 4L19 7"/></svg>' : dayDate(cur, d, { weekday: 'short' })}</span></button>`).join('')}</div>`;
  let body;
  if (!posted.length) {
    body = `<div class="empty-box"><h2>No bouts yet</h2><p>The Sumo Association usually posts days 1 and 2 together, two days before the start. For ${cur.name} that is ${dayDate(cur, -1, { weekday: 'long', day: 'numeric', month: 'long' })}. After that, each new day appears here the day before.</p>
      <a class="btn main" href="#banzuke">Scout the banzuke</a></div>`;
  } else {
    // Bouts are listed from the top down. On TV they come from the bottom up.
    const list = order === 'fought' ? [...file.bouts[day]].reverse() : file.bouts[day];
    const some = decided(day) > 0, done = watched(day), upNext = some && !done ? [...file.bouts[day]].reverse().find(b => !isOpen(b, day)) : null;
    // Going into this day, but never past what was watched.
    const recTo = Math.min(day - 1, to), rec = recTo ? Yusho.records(file, recTo, NAMES) : null;
    const skipped = []; for (let d = to + 1; d < day; d++) if (decided(d) && !watched(d)) skipped.push(d);
    const said = skipped.length > 2 ? `days ${skipped[0]} to ${skipped[skipped.length - 1]}` : `day${skipped.length > 1 ? 's' : ''} ${skipped.join(' and ')}`;
    const finish = some && !done ? `<div class="btns finish"><button class="btn main" data-act="watched">I have watched day ${day}</button>${skipped.length ? `<button class="btn" data-act="watched-to">Days 1 to ${day}, all of them</button>` : ''}</div><p class="cap">This shows the results of the day and adds them to the records, the race and the points.</p>` : '';
    body = `<div class="bouts-head"><h2>Day ${day}, ${dayDate(cur, day)}</h2>${done ? '<button class="btn sm" data-act="unwatch">Hide again</button>' : ''}</div>
    ${skipped.length ? `<p class="note">You have not watched ${said} yet, so records here are ${to ? `from after day ${to}` : 'left out'}. <button class="link" data-day="${skipped[0]}">Go to day ${skipped[0]}</button></p>` : ''}
    <div class="seg" role="group" aria-label="Order">${[['fought', 'As fought'], ['top', 'Top bout first']].map(([k, l]) => `<button data-order="${k}" aria-pressed="${k === order}">${l}</button>`).join('')}</div>
    <ul class="bouts">${list.map(b => boutCard(b, day, rec, b === upNext)).join('')}</ul>
    ${rec && !skipped.length ? `<p class="cap">Records are from after day ${recTo}.</p>` : ''}
    ${finish}
    ${to ? raceHtml() : ''}
    ${behind() ? `<p class="cap all"><button class="link" data-act="show-all">Show everything so far</button>, up to day ${Yusho.lastDay(file)}. Newer results stay hidden.</p>` : ''}`;
  }
  return `<div class="wrap page"><h1>${cur.name} bouts</h1>
  ${posted.length ? '<p class="lead">No spoilers: tap a bout for its result, or mark the whole day when you have watched it.</p>' : ''}
  ${strip}${body}
  ${posted.length ? '<p class="src">Bouts and results: <a href="https://www.sumo-api.com" target="_blank" rel="noopener">Sumo-API</a>. New results show up here by themselves.</p>' : ''}</div>`;
}

/* ---------- league ---------- */
let seg = null, focus = null;
const bLabel = id => (byId(id) || { name: id }).name;
function flagsChart(rows, note) {
  const max = Math.max(...rows.map(r => r.total));
  return `<div class="nobori" role="img" aria-label="Total points per manager. The table below has the same numbers.">${rows.map((r, i) => `<button class="nb${r.place === 1 ? ' first' : ''}" data-m="${r.id}" tabindex="-1"><b>${r.total}</b>${r.total / max < .3 ? `<span>${esc(r.m.short)}</span>` : ''}<i style="height:calc((100% - 24px) * ${(r.total / max).toFixed(3)})">${r.total / max < .3 ? '' : `<span>${esc(r.m.short)}</span>`}</i></button>`).join('')}</div>${note ? `<p class="cap">${note}</p>` : ''}`;
}
// Points behind the leader after each basho. One line is lit, the rest stay grey.
function raceChart(season, t) {
  if (t.held.length < 2) return '';
  const cum = {}; t.rows.forEach(r => { let c = 0; cum[r.id] = t.held.map(b => (c += r.scores[b] || 0)); });
  const lead = t.held.map((_, i) => Math.max(...t.rows.map(r => cum[r.id][i])));
  // Only people who played most of the year; the others would flatten the scale.
  const full = t.rows.filter(r => r.played === t.held.length);
  if (full.length < 2) return '';
  if (!full.some(r => r.id === focus)) focus = full[0].id;
  const W = 640, H = 260, L = 34, Rr = 14, T = 14, B = 30;
  const worst = Math.max(10, ...full.map(r => Math.max(...cum[r.id].map((v, i) => lead[i] - v))));
  const top = Math.ceil(worst / 10) * 10;
  const x = i => L + i * (W - L - Rr) / (t.held.length - 1), y = g => T + g / top * (H - T - B);
  const line = r => cum[r.id].map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(lead[i] - v).toFixed(1)}`).join('');
  const f = full.find(r => r.id === focus);
  const ticks = [0, top / 2, top];
  return `<section><h2>Gap to the lead</h2><p class="lead">Points behind first place after each basho. Pick a manager to follow.</p>
  <div class="chips" role="group" aria-label="Manager">${full.map(r => `<button class="chip" data-focus="${r.id}" aria-pressed="${r.id === focus}">${esc(r.m.short)}</button>`).join('')}</div>
  <svg class="gap" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.m.name)}: ${t.held.map((b, i) => `${bLabel(b)} ${lead[i] - cum[f.id][i]} behind`).join(', ')}">
    ${ticks.map(v => `<line class="grid" x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v ? '-' + v : 0}</text>`).join('')}
    ${full.filter(r => r !== f).map(r => `<path class="other" d="${line(r)}"/>`).join('')}
    <path class="hot" d="${line(f)}"/>
    ${t.held.map((b, i) => `<g><circle class="dot" cx="${x(i)}" cy="${y(lead[i] - cum[f.id][i])}" r="5"/><circle class="hit" cx="${x(i)}" cy="${y(lead[i] - cum[f.id][i])}" r="22"><title>${bLabel(b)}: ${lead[i] === cum[f.id][i] ? 'in the lead' : lead[i] - cum[f.id][i] + ' behind'}</title></circle></g>`).join('')}
    ${t.held.map((b, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === t.held.length - 1 ? 'end' : 'middle'}">${bLabel(b)}</text>`).join('')}
  </svg>
  <p class="cap">${esc(f.m.short)}: ${t.held.map((b, i) => `${bLabel(b)} ${lead[i] - cum[f.id][i] ? '-' + (lead[i] - cum[f.id][i]) : 'leads'}`).join(', ')}.${full.length < t.rows.length ? ' Only managers who played every basho are drawn.' : ''}</p></section>`;
}
const mBtn = r => `<button class="link" data-m="${r.id}">${esc(r.m.name)}</button>`;
function seasonView(season) {
  const t = table(season), noteIds = Object.keys(season.notes || {});
  return `<section>${flagsChart(t.rows)}
  <div class="scroll" tabindex="0" role="region" aria-label="Standings"><table><thead><tr><th>#</th><th class="l">Manager</th><th>Total</th>${t.held.map(b => `<th>${bLabel(b)}</th>`).join('')}<th>Avg</th><th>Rating</th></tr></thead>
  <tbody>${t.rows.map(r => `<tr><td>${r.place}</td><th class="l" scope="row">${mBtn(r)}</th><td><b>${r.total}</b></td>${t.held.map(b => r.scores[b] === undefined ? '<td class="nil">–</td>' : `<td${r.places[b] === 1 ? ' class="win"' : ''}>${r.scores[b]}${(season.notes || {})[r.id + '.' + b] ? '*' : ''}</td>`).join('')}<td>${r.avg.toFixed(1)}</td><td>${r.rating.toFixed(1)}</td></tr>`).join('')}</tbody></table></div>
  <p class="cap">Highlighted scores were the best of that basho. Rating is the average per basho, times 0.7 plus 0.3 for full attendance.${noteIds.map(k => ` * ${esc(M[k.split('.')[0]].short)}, ${bLabel(k.split('.')[1])}: ${esc(season.notes[k])}.`).join('')}</p></section>
  ${raceChart(season, t)}
  ${season.url ? `<a class="btn gap-top" href="${season.url}">Open the full ${season.year} archive</a>` : ''}`;
}
function dailyTable() {
  const pts = Object.fromEntries(Object.entries(file.daily).map(([m, d]) => [m, d.slice(0, watchedTo())])), ids = Object.keys(pts);
  const n = Math.max(0, ...ids.map(i => pts[i].length)); if (!n) return '';
  const rows = ids.map(id => ({ id, m: M[id], d: pts[id], total: pts[id].reduce((a, x) => a + x, 0) })).sort((a, b) => b.total - a.total);
  return `<section><h2>${cur.name}, day by day</h2><div class="scroll" tabindex="0" role="region" aria-label="Daily points"><table><thead><tr><th>#</th><th class="l">Manager</th><th>Total</th>${Array.from({ length: n }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${placeIn(rows, r.total, x => x.total)}</td><th class="l" scope="row">${mBtn(r)}</th><td><b>${r.total}</b></td>${Array.from({ length: n }, (_, i) => `<td>${r.d[i] === undefined ? '–' : r.d[i]}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}
function league() {
  const all = seasons(), started = Object.keys(all[0].results).length > 0;
  if (seg === null) seg = String(SEASON.year);
  const segs = [...all.map(s => String(s.year)), 'all'];
  let body;
  if (seg === 'all') {
    const rows = allTime();
    body = `<section>${flagsChart(rows)}<div class="scroll" tabindex="0" role="region" aria-label="All-time table"><table><thead><tr><th>#</th><th class="l">Manager</th><th>Points</th><th>Basho</th><th>Avg</th><th>Best</th><th>Basho titles</th><th>Sake</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.place}</td><th class="l" scope="row">${mBtn(r)}</th><td><b>${r.total}</b></td><td>${r.played}</td><td>${r.avg.toFixed(1)}</td><td>${r.best}</td><td>${r.titles || '–'}</td><td>${r.sake || '–'}</td></tr>`).join('')}</tbody></table></div><p class="cap">Every point since the league began in January 2026. Shared basho wins count for both.</p></section>`;
  } else if (seg === String(SEASON.year) && !started && hiddenPoints()) {
    body = '';
  } else if (seg === String(SEASON.year) && !started) {
    const joined = Object.entries(file.teams), ids = joined.map(j => j[0]);
    const t26 = table(PAST_SEASONS[0]).rows.filter(r => !ids.includes(r.id));
    body = `<div class="empty-box"><h2>Everyone is on zero</h2><p>The table starts moving on day 1, ${fmtDay(cur.start)}.</p><a class="btn main" href="${esc(file.joinUrl)}" target="_blank" rel="noopener">Join on Fantasizr</a></div>
    <section><h2>On board</h2><ul class="list">${joined.map(([m, team]) => `<li><button class="row" data-m="${m}"><span class="who"><strong>${esc(M[m].name)}</strong><span>${esc(team)}</span></span></button></li>`).join('')}</ul></section>
    ${t26.length ? `<section><h2>Played last year, not in yet</h2><p class="lead">Tap a name for their ${PAST_SEASONS[0].year} record. New teams show up here after the next check of Fantasizr.</p><div class="chips">${t26.map(r => `<button class="chip" data-m="${r.id}">${esc(r.m.short)}</button>`).join('')}</div></section>` : ''}`;
  } else {
    const s = all.find(x => String(x.year) === seg);
    body = (s === all[0] ? dailyTable() : '') + seasonView(s);
  }
  return `<div class="wrap page"><h1>League</h1><div class="seg" role="group" aria-label="Season">${segs.map(s => `<button data-seg="${s}" aria-pressed="${s === seg}">${s === 'all' ? 'All time' : s}</button>`).join('')}</div>${seg === String(SEASON.year) || seg === 'all' ? leagueNote() : ''}${body}</div>`;
}
function manager(id) {
  const m = M[id];
  const parts = seasons().map(s => { const t = table(s), r = t.rows.find(x => x.id === id); return r ? { s, t, r } : null; }).filter(Boolean);
  const a = allTime().find(x => x.id === id);
  openSheet(`<h2 id="sheet-title">${esc(m.name)}</h2>${a ? `<dl class="facts big"><div><dt>Points</dt><dd>${a.total}</dd></div><div><dt>Basho played</dt><dd>${a.played}</dd></div><div><dt>Average</dt><dd>${a.avg.toFixed(1)}</dd></div><div><dt>Best basho</dt><dd>${a.best}</dd></div></dl>` : ''}
  ${file.teams[id] ? `<h3>${cur.name} ${SEASON.year}</h3><p>${esc(file.teams[id])}</p>` : ''}
  ${hiddenPoints() ? `<p class="cap">${watchedTo() ? `Points are from after day ${watchedTo()}, the last day you have watched.` : `${cur.name} points show up as you mark days as watched.`}</p>` : ''}
  ${parts.map(({ s, t, r }) => `<h3>${s.year}: ${ordinal(r.place)} of ${t.rows.length}</h3><ul class="mlist">${t.held.map(b => `<li><span>${bLabel(b)}</span><span>${r.scores[b] === undefined ? 'Did not play' : esc(r.teams[b] || '')}</span><b>${r.scores[b] === undefined ? '–' : r.scores[b]}</b><span>${r.places[b] ? ordinal(r.places[b]) : ''}</span></li>`).join('')}</ul>`).join('')}`);
}

/* ---------- more ---------- */
const WATCH = [
  ['http://www.theforevercove.com/', 'The Forever Cove', 'Full recordings of each day, usually up in the evening, Hungarian time. Name: large, password: sushi.'],
  ['https://www3.nhk.or.jp/nhkworld/en/tv/sumo/', 'NHK World', 'The official English coverage, also on smart TVs. Recordings and highlights in the evening.'],
  ['https://youtube.com/@knitamaya', 'Knitamaya on YouTube', 'Same-day uploads with English commentary.'],
  ['https://youtube.com/@nhkworldjapan', 'NHK World Japan on YouTube', 'Official channel, usually a day behind.'],
  ['https://www.twitch.tv/lofisumoclub', 'Lofi Sumo Club on Twitch', 'Live stream, recommended by Ricsi.'],
  ['https://www.twitch.tv/queenbee', 'QueenBee on Twitch', 'Another popular live stream.'],
  ['https://www.twitch.tv/leodickinsonsumo', 'LeoDickinsonSumo on Twitch', 'Live and recorded bouts with commentary.'],
];
function more() {
  const past = PAST_SEASONS[0], theme = document.documentElement.dataset.theme || 'dark';
  return `<div class="wrap page"><h1>More</h1>
  <section><h2>Where to watch</h2><p class="lead">Estig csak kevés spoilert, plz :D</p><ul class="links">${WATCH.map(([u, t, d]) => `<li><a href="${u}" target="_blank" rel="noopener"><strong>${t}</strong><span>${d}</span></a></li>`).join('')}</ul></section>
  <section><h2>How points work</h2><ul class="score"><li><b>2</b><span>for every win by one of your four</span></li><li><b>1</b><span>extra for a kinboshi, a maegashira beating a yokozuna</span></li><li><b>1</b><span>extra for each special prize on the last day</span></li></ul><p>You field four rikishi and can swap between days. Points from all six basho add up, and the highest total in November gets the sake.</p></section>
  <section><h2>Sumo words</h2><details class="words"><summary>All ${GLOSSARY.length} words explained</summary><dl>${GLOSSARY.map(([w, t]) => `<div><dt>${esc(w)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl></details></section>
  <section><h2>The ${past.year} season</h2><ul class="links"><li><a href="2026/"><strong>Season page</strong><span>Final table, awards, share cards and all Kyūshū bouts</span></a></li>${past.bashos.map(b => `<li><a href="2026/dagi_liga_${b}_2026.html"><strong>${bLabel(b)} report</strong><span>Day by day, ${byId(b).city}</span></a></li>`).join('')}</ul></section>
  ${canInstall() ? '<section class="install"><h2>On your phone</h2><p class="lead">Put Dagi Liga on your home screen and open it like an app.</p><div class="btns"><button class="btn main" data-act="install">Install</button></div></section>' : ''}
  <section><h2>Appearance</h2><div class="seg" role="group" aria-label="Theme">${[['dark', 'Dark'], ['light', 'Light'], ['auto', 'Automatic']].map(([k, l]) => `<button data-theme-set="${k}" aria-pressed="${k === theme}">${l}</button>`).join('')}</div></section>
  <p class="src">Curated by Richard Fejes. League by <a href="https://www.fantasizr.com" target="_blank" rel="noopener">Fantasizr</a>. <span lang="ja">大相撲を楽しもう!</span></p></div>`;
}

/* ---------- routing and events ---------- */
const PAGES = { home, banzuke, bouts, league, more, news: newsPage };
const TITLES = { home: 'Dagi Liga 2027', banzuke: 'Banzuke', bouts: 'Bouts', league: 'League', more: 'More', news: 'News' };
function route() { const [p, arg] = location.hash.slice(1).split('/'); return { page: PAGES[p] ? p : 'home', arg }; }
function render(keep) {
  const { page, arg } = route();
  if (page === 'banzuke' && arg) {
    const ids = [...new Set(arg.split('.'))].filter(id => R[id] && R[id].rank).slice(0, 4);
    shared = ids.length ? ids : null;
    history.replaceState(null, '', '#banzuke');
  }
  if (page === 'bouts' && arg) {
    if (file.bouts[arg]) day = +arg;
    history.replaceState(null, '', '#bouts');
  }
  $('#main').innerHTML = PAGES[page]();
  document.body.dataset.page = page;
  document.title = page === 'home' ? TITLES.home : `${TITLES[page]} · Dagi Liga 2027`;
  document.querySelectorAll('.nav a').forEach(a => a.hash === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  tray(); tick();
  if (!keep) scrollTo(0, 0);
  const d = $('.days [aria-pressed=true]'); if (d) d.parentNode.scrollLeft = d.offsetLeft - d.parentNode.clientWidth / 2 + 24;
}
const keepPlace = () => { const y = scrollY; render(true); scrollTo(0, y); };
const refreshBody = () => { const b = $('#bz-body'); if (b) b.innerHTML = banzukeBody(); tray(); };

addEventListener('hashchange', () => { if (sheet.open) sheet.close(); render(); $('#main').focus({ preventScroll: true }); });
document.addEventListener('click', e => {
  const term = e.target.closest('.term'); if (term) return showTerm(term);
  const hadTerm = hideTerm();   // a tap anywhere else puts the explanation away, also on the explanation itself
  if (e.target === sheet) return hadTerm || sheet.close();
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.photo) photo(d.photo);
  else if (d.r) rikishi(d.r);
  else if (d.news) story(NEWS[d.news]);
  else if (d.m) manager(d.m);
  else if (d.four) { if (toggleFour(d.four)) { rikishi(d.four); $('[data-four]', sheet).focus(); refreshBody(); } }
  else if (d.filter) { view.filter = d.filter; document.querySelectorAll('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b)); refreshBody(); }
  else if (d.day) { day = +d.day; render(true); }
  else if (d.seg) { seg = d.seg; render(true); }
  else if (d.focus) { focus = d.focus; const y = scrollY; render(true); scrollTo(0, y); }
  else if (d.themeSet) {
    document.documentElement.dataset.theme = d.themeSet;
    try { localStorage.setItem('dagi.theme', d.themeSet); } catch (x) { /* private mode */ }
    render(true);
  }
  else if (d.act === 'close') sheet.close();
  else if (d.act === 'share') shareFour();
  else if (d.act === 'install') install();
  else if (d.act === 'install-close') { store.set('install.closed', +now()); hideInstall(); toast('Hidden. You can still install it under More.'); }
  else if (d.act === 'copy-site') copySite();
  else if (d.act === 'take-shared') { four = shared; shared = null; saveFour(); render(true); }
  else if (d.act === 'drop-shared') { shared = null; render(true); }
  else if (d.open) { openBout(day, d.open); keepPlace(); const n = $('.bout.next .open'); if (n) n.focus({ preventScroll: true }); }
  else if (d.order) { order = d.order; store.set('order', order); keepPlace(); }
  else if (d.act === 'watched') { mark(day); saveMarks(); keepPlace(); toast(`Day ${day} is marked as watched`); }
  else if (d.act === 'watched-to') { markTo(day); keepPlace(); toast(`Days 1 to ${day} are marked as watched`); }
  else if (d.act === 'show-all') { markTo(Yusho.lastDay(file)); keepPlace(); }
  else if (d.act === 'unwatch') { delete marks.days[day]; delete marks.bouts[day]; saveMarks(); keepPlace(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { view.q = e.target.value; refreshBody(); }
  if (e.target.id === 'sort') { view.sort = e.target.value; refreshBody(); }
});
/* ---------- results that arrive while the page is open ---------- */
async function refresh(ids = [cur.id]) {
  let changed = false;
  await Promise.all(ids.map(async id => {
    try {
      const res = await fetch(`data/live/${SEASON.year}-${id}.json`, { cache: 'no-cache' });
      if (!res.ok) return;
      const live = await res.json(), was = JSON.stringify(BASHO_FILES[id]);
      applyLive(id, live);
      store.set('live.' + SEASON.year + id, live);
      if (JSON.stringify(BASHO_FILES[id]) !== was) changed = true;
    } catch (e) { /* offline: keep what we have */ }
  }));
  if (!changed) return;
  file = BASHO_FILES[cur.id];
  const { page } = route();
  if (page !== 'banzuke' && page !== 'more') keepPlace();
}
const resultsDue = () => { const d = bashoDay(cur); return d >= -2 && d <= 16; };
setInterval(() => { if (!document.hidden && resultsDue()) refresh(); }, 600000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && resultsDue()) refresh(); });

/* ---------- a newer version of the site ---------- */
// GitHub Pages lets browsers keep files for ten minutes, and an installed app can stay open for days. So on every opening,
// and on coming back to it, compare the files this page runs on with the ones on the server, and reload if any differ.
const PARTS = [location.pathname, ...[...document.querySelectorAll('script[src], link[rel=stylesheet]')].map(x => x.src || x.href)
  .filter(u => new URL(u).origin === location.origin)];
const readParts = cache => Promise.all(PARTS.map(async u => {
  const res = await fetch(u, { cache });
  if (!res.ok) throw new Error(res.status);
  return res.text();
}));
const running = readParts('force-cache').catch(() => null);   // the saved copies, which this page was just built from
let checkedAt = 0;
async function checkVersion() {
  if (now() - checkedAt < 60000) return;
  checkedAt = +now();
  try {
    const old = await running, fresh = await readParts('no-cache');   // this also replaces the saved copies
    if (!old || fresh.every((t, i) => t === old[i])) return;
    // While an update spreads, servers can disagree for a moment. Never reload twice in a row over that.
    if (now() - (+sessionStorage.getItem('dagi.reloaded') || 0) < 120000) return;
    sessionStorage.setItem('dagi.reloaded', +now());
    const go = () => {
      if (route().page === 'bouts') history.replaceState(null, '', '#bouts/' + day);   // come back to the same day
      location.reload();
    };
    if (sheet.open) sheet.addEventListener('close', go, { once: true }); else go();
  } catch (e) { /* offline: keep what we have */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });

setInterval(tick, 15000);
render();
checkVersion();
refresh(withFile.filter(b => state(b) !== 'next' || b === cur).map(b => b.id));
})();
