// Fetches new bouts, results and Fantasizr points into data/live/<year>-<basho>.json. Runs by itself during a basho,
// see .github/workflows/results.yml. Budapest time: from 12:00 it asks once an hour until the day's results
// and the next day's bouts are in, and from 15:00 until the day's Fantasizr points are in. Then not again until tomorrow.
// Between the banzuke and the first day it only looks at 15:00 who has joined the league.
// By hand, at any hour: node tools/update-results.js --now
// Sources: sumo-api.com for the bouts, fantasizr.com for the league
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const Yusho = require('../assets/yusho.js');
const Fantasizr = require('./fantasizr.js');
const API = 'https://www.sumo-api.com/api';
const DAY = 864e5;
const BOUTS_FROM = 12, POINTS_FROM = 15;   // hours in Budapest

const complete = list => !!list && list.length > 0 && list.every(b => b[3]);
const samePair = (a, b) => a[0] === b[0] && a[1] === b[1];

function loadData() {
  const files = fs.readdirSync(path.join(root, 'data/2027')).map(f => 'data/2027/' + f);
  return new Function(['data/rikishi.js', 'data/managers.js', 'data/season-2027.js', ...files].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n')
    + '\nreturn { RIKISHI_RAW, MANAGERS, SEASON, BASHO_FILES };')();
}
async function getJson(url) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
      return await res.json();
    } catch (e) {
      if (i === 3) throw e;
      await new Promise(r => setTimeout(r, i * 3000));
    }
  }
}

// 'Juryo 1 East' -> 'J1'
const shortRank = r => { const [d, n] = String(r || '').split(' '); return ({ Juryo: 'J', Makushita: 'Ms' }[d] || (d || '')[0] || '') + (n || ''); };

// Returns the new contents of the live file. `get` is passed in so it can be tested without the network.
async function update({ bashoId, day, names, idToName, live, get, log = console.log }) {
  const next = { ...live, bouts: { ...live.bouts }, visitors: { ...live.visitors }, playoff: live.playoff || null, final: !!live.final };
  const known = {};
  let everyone = null;
  // `names` are makuuchi and juryo. The API's ring name is normally ours too. If not (a new name, another spelling),
  // the JSA id settles it.
  async function nameOf(id, shikona, rank) {
    if (known[id]) return known[id];
    let name = shikona;
    if (!names.has(name)) {
      everyone = everyone || (await get(`${API}/rikishis?limit=1000`)).records || [];
      const r = everyone.find(x => x.id === id);
      name = (r && idToName[r.nskId]) || shikona;
    }
    if (!names.has(name)) {
      next.visitors[name] = shortRank(rank);
      log(`::warning::${name} (${rank}) is not on our banzuke, so he has no profile`);
    }
    return known[id] = name;
  }
  // Wins against each other before this bout. Default wins are not counted, as is usual.
  async function headToHead(m) {
    try {
      const all = (await get(`${API}/rikishi/${m.eastId}/matches/${m.westId}`)).matches || [];
      const before = all.filter(x => x.winnerId && x.kimarite !== 'fusen' && (x.bashoId < bashoId || (x.bashoId === bashoId && x.day < m.day)));
      const won = before.filter(x => x.winnerId === m.eastId).length;
      return `${won}-${before.length - won}`;
    } catch (e) { log(`::warning::no head to head for ${m.eastShikona} and ${m.westShikona}: ${e.message}`); return ''; }
  }

  // From the last finished day, in case of a late correction, to tomorrow.
  // Days 1 and 2 are drawn together, before the start.
  let from = 1;
  while (from < 15 && complete(next.bouts[from])) from++;
  for (let d = Math.max(1, from - 1); d <= Math.min(15, Math.max(2, day + 1)); d++) {
    const res = await get(`${API}/basho/${bashoId}/torikumi/Makuuchi/${d}`);
    const list = (res.torikumi || []).filter(m => m.day === d && m.eastId && m.westId).sort((a, b) => b.matchNo - a.matchNo);
    if (!list.length) break;
    const old = next.bouts[d] || [], out = [];
    for (const m of list) {
      const pair = [await nameOf(m.eastId, m.eastShikona, m.eastRank), await nameOf(m.westId, m.westShikona, m.westRank)];
      const was = old.find(b => samePair(b, pair));
      const win = m.winnerId === m.eastId ? 'e' : m.winnerId === m.westId ? 'w' : '';
      const h2h = (was && was[2]) || await headToHead(m);
      // Never lose a result we already have because of a hiccup at the source.
      out.push(win || !was ? [...pair, h2h, win, win ? m.kimarite || '' : ''] : was);
    }
    next.bouts[d] = out;
  }
  // The source keeps a playoff as day 16. With three or more in it, the last bout decides.
  if (complete(next.bouts[15]) && !next.final) {
    const res = await get(`${API}/basho/${bashoId}/torikumi/Makuuchi/16`);
    const m = (res.torikumi || []).filter(x => x.winnerId).sort((a, b) => b.matchNo - a.matchNo)[0];
    const champion = (res.yusho || []).find(y => y.type === 'Makuuchi');
    // Level at the top without a playoff bout means the source is not done yet.
    const table = Object.values(Yusho.records(next, 15, [])).map(r => r.w), top = Math.max(...table);
    next.final = !!champion && (!!m || table.filter(w => w === top).length === 1);
    if (m && champion && champion.rikishiId === m.winnerId) {
      const e = await nameOf(m.eastId, m.eastShikona, m.eastRank), w = await nameOf(m.westId, m.westShikona, m.westRank);
      const eastWon = m.winnerId === m.eastId;
      next.playoff = { winner: eastWon ? e : w, loser: eastWon ? w : e, kimarite: m.kimarite };
    }
  }
  return next;
}

// Nothing left to ask for today: the day's results are in, and so are tomorrow's bouts.
const boutsDone = (day, live) => {
  if (day >= 15) return !!live.final;
  return (day < 1 || complete(live.bouts[day])) && (live.bouts[Math.max(1, day + 1)] || []).length > 0;
};

// The points too. After the last day the league is read once more, for the special prizes.
const pointsDone = (day, live) => day < 1 || (day > 15 ? !!(live.fantasy || {}).closed : ((live.fantasy || {}).scored || 0) >= day);

// One bout per line, so a commit shows exactly which results came in.
// And one manager per line.
const fantasy = f => !f ? 'null' : `{\n${Object.entries(f).map(([k, v]) => `  "${k}": ` + (v && typeof v === 'object' && Object.keys(v).length
  ? `{\n${Object.entries(v).map(([m, x]) => `    ${JSON.stringify(m)}: ${JSON.stringify(x)}`).join(',\n')}\n  }` : JSON.stringify(v))).join(',\n')}\n}`;
function format(live) {
  const days = Object.keys(live.bouts).map(Number).sort((a, b) => a - b);
  return `{\n"bouts": {${days.map(d => `\n"${d}": [\n${live.bouts[d].map(b => '  ' + JSON.stringify(b)).join(',\n')}\n]`).join(',')}${days.length ? '\n' : ''}},\n"visitors": ${JSON.stringify(live.visitors)},\n"playoff": ${JSON.stringify(live.playoff)},\n"final": ${!!live.final},\n"fantasy": ${fantasy(live.fantasy)}\n}\n`;
}

async function main(now) {
  const { RIKISHI_RAW, MANAGERS, SEASON, BASHO_FILES } = loadData();
  // At noon in Budapest the day's bouts are over in Japan, and both places have the same date.
  const [date, hour] = new Date(Date.now()).toLocaleString('sv-SE', { timeZone: 'Europe/Budapest' }).split(' ');
  const dayOf = b => Math.round((new Date(date) - new Date(b.start)) / DAY) + 1;
  // One day extra at the end, for a late playoff and the special prizes.
  const b = SEASON.bashos.find(x => date >= x.banzuke && dayOf(x) <= 16);
  if (!b) return console.log('No basho on.');
  const day = dayOf(b);
  if (!BASHO_FILES[b.id]) {
    if (day < -1) return console.log(`No data/${SEASON.year}/${b.id}.js yet.`);
    throw new Error(`${b.name} is on, but data/${SEASON.year}/${b.id}.js does not exist`);
  }
  const idToName = Object.fromEntries(Object.entries(RIKISHI_RAW).map(([id, l]) => [id, l.split('|')[0]]));
  const h = parseInt(hour);
  if (!now && h < BOUTS_FROM) return console.log('Too early.');
  const file = BASHO_FILES[b.id];
  const names = new Set([...file.banzuke, ...(file.juryo || [])].flatMap(r => r.slice(1)).filter(Boolean).map(id => idToName[id]));
  const out = path.join(root, `data/live/${SEASON.year}-${b.id}.json`);
  const before = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  const live = before ? JSON.parse(before) : { bouts: {}, visitors: {}, playoff: null };
  // Days 1 and 2 are drawn two days before the start, which is day -1.
  const wantBouts = day >= -1 && (now || !boutsDone(day, live));
  const wantPoints = now || (h >= POINTS_FROM && !pointsDone(day, live)) || (day < 1 && h === POINTS_FROM);
  if (!wantBouts && !wantPoints) return console.log('Nothing to ask for.');

  // One source being down must not hold up the other.
  let next = live, failed = null;
  if (wantBouts) {
    try { next = await update({ bashoId: b.start.slice(0, 7).replace('-', ''), day, names, idToName, live, get: getJson }); }
    catch (e) { failed = e; }
  }
  const league = Fantasizr.leagueId(file.leagueUrl);
  if (wantPoints && league) {
    try { next = { ...next, fantasy: await Fantasizr.sync({ league, day, managers: MANAGERS, names, bouts: { ...next.bouts, ...file.bouts }, old: next.fantasy || {}, get: getJson }) }; }
    catch (e) { console.log(`::warning::Fantasizr: ${e.message}`); }
  }
  if (failed) console.log(`::warning::Bouts: ${failed.message}`);
  const text = format(next);
  if (text === before) {
    if (failed) throw failed;   // a red run, so GitHub sends a mail
    return console.log('Nothing new.');
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  console.log(`Updated ${path.relative(root, out)}`);
}
module.exports = { update, format };
if (require.main === module) main(process.argv.includes('--now')).catch(e => { console.error(`::error::${e.message}`); process.exit(1); });
