// Run after editing a basho file: node tools/check.js
// Catches the usual slips: a misspelt ring name, a rikishi drawn twice, a line-up that is not four.
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const files = fs.readdirSync(path.join(__dirname, '../data/2027')).map(f => 'data/2027/' + f);
const D = new Function(['data/rikishi.js', 'data/managers.js', 'data/season-2027.js', 'data/news.js', 'data/glossary.js', ...files].map(read).join('\n')
  + '\nreturn { RIKISHI_RAW, MANAGERS, SEASON, BASHO_FILES, NEWS, GLOSSARY, EVERYDAY };')();
const Live = require('../assets/live.js');
const problems = [];
const managers = new Set(D.MANAGERS.map(m => m.id));
for (const [id, base] of Object.entries(D.BASHO_FILES)) {
  const live = path.join(__dirname, `../data/live/${D.SEASON.year}-${id}.json`);
  const b = Live.merge(base, fs.existsSync(live) ? JSON.parse(fs.readFileSync(live, 'utf8')) : null);
  const bad = t => problems.push(`${id}: ${t}`);
  if (!D.SEASON.bashos.some(x => x.id === id)) bad('not in the season file');
  const ids = b.banzuke.flatMap(r => r.slice(1)).filter(Boolean);
  if (new Set(ids).size !== ids.length) bad('someone is on the banzuke twice');
  if (ids.length !== 42) bad(`${ids.length} rikishi on the banzuke, expected 42`);
  ids.forEach(i => { if (!D.RIKISHI_RAW[i]) bad(`no profile for ${i}`); });
  if (!b.juryo) bad('no juryo list, so visitors have no profile');
  const juryo = (b.juryo || []).flatMap(r => r.slice(1)).filter(Boolean);
  juryo.forEach(i => { if (!D.RIKISHI_RAW[i]) bad(`no profile for ${i}`); if (ids.includes(i)) bad(`${i} is in both makuuchi and juryo`); });
  const visitors = new Set(juryo.filter(i => D.RIKISHI_RAW[i]).map(i => D.RIKISHI_RAW[i].split('|')[0]));
  const names = new Set(ids.filter(i => D.RIKISHI_RAW[i]).map(i => D.RIKISHI_RAW[i].split('|')[0]));
  for (const [d, list] of Object.entries(b.bouts)) {
    const seen = new Set();
    list.forEach(([e, w, , win]) => {
      [e, w].forEach(n => {
        if (!names.has(n) && !visitors.has(n) && !b.visitors[n]) bad(`day ${d}: "${n}" is not on the banzuke or in visitors`);
        if (seen.has(n)) bad(`day ${d}: ${n} fights twice`);
        seen.add(n);
      });
      if (!['e', 'w', '', undefined].includes(win)) bad(`day ${d}: winner "${win}" for ${e} v ${w}`);
    });
  }
  for (const k of ['teams', 'daily', 'lineups']) Object.keys(b[k]).forEach(m => { if (!managers.has(m) && !b.managers[m]) bad(`${k}: unknown manager "${m}"`); });
  for (const [m, days] of Object.entries(b.lineups)) for (const [d, four] of Object.entries(days)) {
    if (base.lineups[m] ? new Set(four).size !== 4 : new Set(four).size !== four.length || four.length > 4) bad(`${m}, day ${d}: ${four.length} picks`);
    four.forEach(n => { if (!names.has(n) && (base.lineups[m] || !visitors.has(n))) bad(`${m}, day ${d}: "${n}" is not on the banzuke`); });
  }
}
for (const n of D.NEWS) {
  const bad = t => problems.push(`news "${n.title}": ${t}`);
  if (!D.RIKISHI_RAW[n.id]) bad(`no profile for ${n.id}`);
  if (!/^\d{4}-\d\d-\d\d$/.test(n.date) || isNaN(new Date(n.date))) bad(`date "${n.date}"`);
  if (!n.title || !n.text || !n.src) bad('title, text or src is missing');
  if (!Array.isArray(n.more) || !n.more.length) bad('the longer story (more) is missing');
  if (n.after && !(D.SEASON.bashos.some(b => b.id === n.after[0]) && n.after[1] >= 1 && n.after[1] <= 15)) bad(`after "${n.after}"`);
}
const words = D.GLOSSARY.map(g => g[0]);
if (new Set(words).size !== words.length) problems.push('glossary: a word is there twice');
D.GLOSSARY.forEach(([w, t]) => { if (!w || !t) problems.push(`glossary: "${w}" has no explanation`); });
D.EVERYDAY.forEach(w => { if (!words.includes(w)) problems.push(`glossary: "${w}" is in EVERYDAY but not in the list`); });
console.log(problems.length ? problems.join('\n') : 'All good.');
process.exit(problems.length ? 1 : 0);
