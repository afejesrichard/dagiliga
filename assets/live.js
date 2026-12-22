// Results that arrive by themselves: data/live/<year>-<basho>.json, written by tools/update-results.js.
// Shared by the page and the tools, so both read a basho the same way.
const Live = (() => {
  // Lays the automatic bouts and Fantasizr scores over a basho file. What is typed into the basho file by hand
  // always wins: a whole day for the bouts, a whole manager for the league.
  function merge(file, live) {
    if (!live) return { ...file, managers: {} };
    const f = live.fantasy || {};
    return {
      ...file,
      bouts: { ...live.bouts, ...file.bouts },
      visitors: { ...live.visitors, ...file.visitors },
      playoff: file.playoff || live.playoff || null,
      teams: { ...f.teams, ...file.teams },
      daily: { ...f.daily, ...file.daily },
      lineups: { ...f.lineups, ...file.lineups },
      managers: f.managers || {},
    };
  }
  return { merge };
})();
if (typeof module !== 'undefined') module.exports = Live;
