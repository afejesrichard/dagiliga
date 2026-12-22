// Prints profile lines for data/rikishi.js, and the interview answers in Japanese for data/rikishi-qa.js,
// straight from sumo.or.jp. For a new basho:
//   node tools/fetch-profiles.js banzuke           the makuuchi and juryo rows for the basho file
//   node tools/fetch-profiles.js 4227 3842 ...     profiles for those rikishi ids
const SITE = 'https://www.sumo.or.jp';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const RANKS = { Yokozuna: 'Y', Ozeki: 'O', Sekiwake: 'S', Komusubi: 'K', Maegashira: 'M', Juryo: 'J', Makushita: 'Ms', Sandanme: 'Sd', Jonidan: 'Jd', Jonokuchi: 'Jk' };

const text = html => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"')
  .split('\n').map(x => x.trim()).filter(Boolean);
async function page(path) {
  const res = await fetch(SITE + path, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${SITE + path}`);
  return res.text();
}

function profile(html) {
  const t = text(html), after = (label, from = 0) => t[t.indexOf(label, from) + 1];
  const info = t.indexOf('Basic Information');
  const [month, d, year] = after('Birthday', info).replace(',', '').split(' ');
  const born = `${year}-${String(MONTHS.indexOf(month) + 1).padStart(2, '0')}-${d.padStart(2, '0')}`;
  const num = label => Math.round(parseFloat(after(label, info)));
  const prize = n => +html.match(new RegExp(`prize${n}\\.gif[\\s\\S]*?<dd>\\s*(\\d+)`))[1];
  // Each past basho reads: "2026 November", "West Komusubi" or "East Maegashira #5", the ring name, "7-8" or "7-7-1"
  const past = [];
  for (let i = t.indexOf('Tournament Records', info); i < t.length && past.length < 6; i++) {
    if (!/^20\d\d (January|March|May|July|September|November)$/.test(t[i])) continue;
    const m = t[i + 1].match(/^(?:(East|West) )?(\w+)(?: #(\d+))?$/), rec = t[i + 3];
    if (!m || !RANKS[m[2]]) continue;
    if (/^0-0$/.test(rec)) continue;   // the coming basho
    const n = RANKS[m[2]] === 'O' ? '' : m[3] || (/^[MJ]/.test(RANKS[m[2]]) ? '1' : '');
    past.push({ basho: t[i], text: `${m[1] === 'West' ? 'W' : 'E'}${RANKS[m[2]]}${n}=${rec}` });
  }
  const tech = [...html.matchAll(/,\['([a-z]+)', (\d+)\]/g)].filter(x => x[1] !== 'etc').map(x => `${x[1]} ${x[2]}`).join(', ');
  return {
    past,
    line: [after('Basic Information').split(' ')[0], html.match(/270x474\/(\d+)\.jpg/)[1], after('Stable', info), after('Birthplace', info), after('Name', info), born,
      num('Height'), num('Weight'), after('Signature Maneuver', info), after('Career Record:'), after('Makuuchi Records:'),
      [1, 7, 8, 9, 10].map(n => prize(String(n).padStart(2, '0'))).join(','), past.map(p => p.text).join(' '), tech].join('|'),
  };
}
const interview = html => text(html).filter(x => /^　?A\./.test(x)).map(x => x.replace(/^　?A\./, '').trim());

async function banzuke() {
  for (const [division, name] of [[1, 'banzuke'], [2, 'juryo']]) {
    const list = JSON.parse(await page(`/EnHonbashoBanzuke/indexAjax/${division}/1/`)).BanzukeTable;
    // East and west alternate, with a blank entry for an empty side. Yokozuna to komusubi are numbered only if there are more rows.
    const rows = [];
    for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
    const word = pair => pair.find(r => r.rikishi_id).banzuke_name.split(' ')[0];
    const count = {};
    rows.forEach(pair => { count[word(pair)] = (count[word(pair)] || 0) + 1; });
    const nth = {};
    console.log(`  ${name}: [`);
    rows.forEach(pair => {
      const w = word(pair), n = nth[w] = (nth[w] || 0) + 1;
      console.log(`    ['${RANKS[w]}${count[w] > 1 ? n : ''}', ${pair.map(r => r.rikishi_id || null).concat(null).slice(0, 2).map(String).join(', ')}],`);
    });
    console.log('  ],');
  }
}
async function main(ids) {
  if (ids[0] === 'banzuke') return banzuke();
  for (const id of ids) {
    const p = profile(await page(`/EnSumoDataRikishi/profile/${id}/`));
    const qa = interview(await page(`/ResultRikishiData/profile/${id}/`));
    console.log(`${id}: ${JSON.stringify(p.line)},`);
    console.log(`  // ${p.past.map(x => x.basho).join(', ')}`);
    console.log(`  // interview: ${JSON.stringify(qa)}`);
  }
}
module.exports = { profile, interview };
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
