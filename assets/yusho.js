// The yusho race: who leads, who can still win, and what it takes.
// Pure functions of a basho file, so they can be tested on finished tournaments.
const Yusho = (() => {
  const lastDay = b => Math.max(0, ...Object.keys(b.bouts).map(Number).filter(d => b.bouts[d].some(x => x[3])));

  // name -> { w, l, a } after `through` days. A makuuchi rikishi with no bout on a finished day was absent.
  function records(b, through, names) {
    const rec = {};
    const get = n => rec[n] || (rec[n] = { w: 0, l: 0, a: 0 });
    names.forEach(get);
    for (let d = 1; d <= through; d++) {
      const day = b.bouts[d];
      if (!day || !day.some(x => x[3])) continue;
      const seen = new Set();
      day.forEach(([e, w, , win]) => {
        seen.add(e); seen.add(w);
        if (!win) return;
        get(win === 'e' ? e : w).w++;
        get(win === 'e' ? w : e).l++;
      });
      names.forEach(n => { if (!seen.has(n)) get(n).a++; });
    }
    return rec;
  }

  // A chaser can at best reach w + left; the leader's floor is their current wins, since they
  // could lose every remaining bout. Everything below follows from those two numbers.
  function math(b, through, names) {
    const left = 15 - through, rec = records(b, through, names);
    const rows = names.map(n => ({ name: n, ...rec[n] })).sort((x, y) => y.w - x.w || x.l - y.l || x.name.localeCompare(y.name));
    if (!rows.length || !through) return null;
    const lead = rows[0].w;
    const leaders = rows.filter(r => r.w === lead), chasers = rows.filter(r => r.w < lead);
    // Leaders drawn against each other next: one must win, so the lead cannot finish below lead + 1.
    const isLeader = n => leaders.some(r => r.name === n);
    const clash = left > 0 && (b.bouts[through + 1] || []).find(x => !x[3] && isLeader(x[0]) && isLeader(x[1]));
    const floor = lead + (clash ? 1 : 0);
    const rival = leaders.length > 1 ? lead + left : (chasers.length ? chasers[0].w + left : lead);
    return {
      rows, left, lead, leaders, floor, total: rows.length,
      showdown: clash ? [clash[0], clash[1]] : null,
      clinch: Math.max(0, rival - lead + 1),   // wins that make the leader untouchable
      share: Math.max(0, rival - lead),        // wins that guarantee at least a playoff
      alive: rows.filter(r => r.w + left >= floor),
      outright: chasers.filter(r => r.w + left > floor),
      playoffOnly: chasers.filter(r => r.w + left === floor),
    };
  }
  return { lastDay, records, math };
})();
if (typeof module !== 'undefined') module.exports = Yusho;
