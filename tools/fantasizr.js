// Reads teams, line-ups and points from the league's public page on Fantasizr. Nobody has to be signed in.
// Picks for a day can be read once that day has started; before that Fantasizr hides them.
const SITE = 'https://www.fantasizr.com/api/web';

const leagueId = url => (String(url || '').match(/\/league\/(\d+)/) || [])[1];
const rows = res => (res && res.response && res.response.data) || [];

// Our id for a Fantasizr user. Someone new gets one made from the name, and is shown under that name.
function managerId(row, managers) {
  const m = managers.find(x => (x.fantasizr || x.name) === row.display_name);
  if (m) return m.id;
  const slug = row.display_name.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '').toLowerCase();
  return 'new-' + (slug || row.team_key);
}

// Returns the new `fantasy` part of the live file.
//   day    today, 1 to 15 during the basho, lower before it, 16 after it
//   bouts  results so far. A day counts as scored on Fantasizr once every win in the line-ups has its points there
async function sync({ league, day, managers, names, bouts, old = {}, get, log = console.log }) {
  const board = rows(await get(`${SITE}/leaderboard/${league}/999`));
  if (!board.length) return old;
  const next = { managers: {}, teams: {}, daily: {}, lineups: {}, scored: old.scored || 0, closed: !!old.closed };
  const teams = board.map(row => ({ id: managerId(row, managers), row })).sort((a, b) => a.id < b.id ? -1 : 1);   // steady order, so nothing changes without news
  teams.forEach(({ id, row }) => {
    next.teams[id] = row.team_name;
    if (id.startsWith('new-')) next.managers[id] = row.display_name;
    next.daily[id] = [...((old.daily || {})[id] || [])];
    next.lineups[id] = { ...((old.lineups || {})[id] || {}) };
  });

  // From the first day without points up to today. The day after the basho, day 15 once more for the special prizes.
  const last = Math.min(15, day);
  for (let d = next.scored + 1; d <= last; d++) {
    const wins = new Set((bouts[d] || []).filter(b => b[3]).map(b => b[3] === 'e' ? b[0] : b[1]));
    let scored = (bouts[d] || []).length > 0 && bouts[d].every(b => b[3]);
    const points = {};
    for (const { id, row } of teams) {
      const res = await get(`${SITE}/team_weekly_stats/${row.team_key}/${d - 1}`);
      const picks = rows(res).filter(p => p.player_key).map(p => ({ name: p.name.trim().split(' ').pop(), total: p.player_total || 0 }));
      if (rows(res).length && !picks.length) { scored = false; continue; }   // still hidden
      points[id] = res.response.total || 0;
      if (picks.some(p => wins.has(p.name) && !p.total)) scored = false;
      const known = picks.map(p => p.name).filter(n => names.has(n) || (log(`::warning::${n} in the line-up of ${row.display_name} is not on our banzuke`), false));
      // Only changes are kept: a day without its own line-up has the one before it.
      const before = Object.keys(next.lineups[id]).map(Number).filter(k => k < d).sort((a, b) => b - a)[0];
      const was = before ? next.lineups[id][before] : [];
      if (JSON.stringify([...known].sort()) !== JSON.stringify([...was].sort())) next.lineups[id][d] = known;
      else delete next.lineups[id][d];
    }
    if (!scored) break;
    teams.forEach(({ id }) => {
      while (next.daily[id].length < d - 1) next.daily[id].push(0);   // joined late
      next.daily[id][d - 1] = points[id];
    });
    next.scored = d;
  }
  if (day > 15 && next.scored === 15) {
    if (old.scored === 15) for (const { id, row } of teams) next.daily[id][14] = (await get(`${SITE}/team_weekly_stats/${row.team_key}/14`)).response.total || 0;
    next.closed = true;
  }
  return next;
}
module.exports = { sync, leagueId };
