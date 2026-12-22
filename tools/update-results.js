// Fetches new bouts and results into data/live/<year>-<basho>.json. Runs by itself during a basho,
// see .github/workflows/results.yml. By hand: node tools/update-results.js
// Source: sumo-api.com, a free service, so finished days are not asked for again.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const API = 'https://www.sumo-api.com/api';
const DAY = 864e5;

const complete = list => !!list && list.length > 0 && list.every(b => b[3]);
const samePair = (a, b) => a[0] === b[0] && a[1] === b[1];

function loadData() {
  const files = fs.readdirSync(path.join(root, 'data/2027')).map(f => 'data/2027/' + f);
  return new Function(['data/rikishi.js', 'data/season-2027.js', ...files].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n')
    + '\nreturn { RIKISHI_RAW, SEASON, BASHO_FILES };')();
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
  const next = { bouts: { ...live.bouts }, visitors: { ...live.visitors }, playoff: live.playoff || null };
  const known = {};
  let everyone = null;
  // The API's ring name is normally ours too. If not (a new name, another spelling), the JSA id settles it.
  async function nameOf(id, shikona, rank) {
    if (known[id]) return known[id];
    let name = shikona;
    if (!names.has(name) && !/^(Juryo|Makushita)/.test(rank)) {
      everyone = everyone || (await get(`${API}/rikishis?limit=1000`)).records || [];
      const r = everyone.find(x => x.id === id);
      name = (r && idToName[r.nskId]) || shikona;
    }
    if (!names.has(name)) {
      next.visitors[name] = shortRank(rank);
      if (!/^(Juryo|Makushita)/.test(rank)) log(`::warning::${name} (${rank}) is not on our banzuke`);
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

  // From the last finished day, in case of a late correction, to the furthest day that can be out.
  let from = 1;
  while (from < 15 && complete(next.bouts[from])) from++;
  for (let d = Math.max(1, from - 1); d <= Math.min(15, day + 2); d++) {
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
  if (complete(next.bouts[15]) && !next.playoff) {
    const res = await get(`${API}/basho/${bashoId}/torikumi/Makuuchi/16`);
    const m = (res.torikumi || []).filter(x => x.winnerId).sort((a, b) => b.matchNo - a.matchNo)[0];
    const champion = (res.yusho || []).find(y => y.type === 'Makuuchi');
    if (m && champion && champion.rikishiId === m.winnerId) {
      const e = await nameOf(m.eastId, m.eastShikona, m.eastRank), w = await nameOf(m.westId, m.westShikona, m.westRank);
      const eastWon = m.winnerId === m.eastId;
      next.playoff = { winner: eastWon ? e : w, loser: eastWon ? w : e, kimarite: m.kimarite };
    }
  }
  return next;
}

// One bout per line, so a commit shows exactly which results came in.
function format(live) {
  const days = Object.keys(live.bouts).map(Number).sort((a, b) => a - b);
  return `{\n"bouts": {${days.map(d => `\n"${d}": [\n${live.bouts[d].map(b => '  ' + JSON.stringify(b)).join(',\n')}\n]`).join(',')}${days.length ? '\n' : ''}},\n"visitors": ${JSON.stringify(live.visitors)},\n"playoff": ${JSON.stringify(live.playoff)}\n}\n`;
}

async function main() {
  const { RIKISHI_RAW, SEASON, BASHO_FILES } = loadData();
  const dayOf = b => Math.floor((Date.now() - new Date(b.start + 'T00:00:00+09:00')) / DAY) + 1;
  // Days 1 and 2 are drawn two days ahead. One day extra at the end for corrections.
  const b = SEASON.bashos.find(x => dayOf(x) >= -2 && dayOf(x) <= 16);
  if (!b) return console.log('No basho on.');
  if (!BASHO_FILES[b.id]) throw new Error(`${b.name} is on, but data/${SEASON.year}/${b.id}.js does not exist`);
  const idToName = Object.fromEntries(Object.entries(RIKISHI_RAW).map(([id, l]) => [id, l.split('|')[0]]));
  const names = new Set(BASHO_FILES[b.id].banzuke.flatMap(r => r.slice(1)).filter(Boolean).map(id => idToName[id]));
  const out = path.join(root, `data/live/${SEASON.year}-${b.id}.json`);
  const before = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  const live = before ? JSON.parse(before) : { bouts: {}, visitors: {}, playoff: null };
  const text = format(await update({ bashoId: b.start.slice(0, 7).replace('-', ''), day: dayOf(b), names, idToName, live, get: getJson }));
  if (text === before) return console.log('Nothing new.');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  console.log(`Updated ${path.relative(root, out)}`);
}
module.exports = { update, format };
if (require.main === module) main().catch(e => { console.error(`::error::${e.message}`); process.exit(1); });
