// Results that arrive by themselves: data/live/<year>-<basho>.json, written by tools/update-results.js.
// Shared by the page and the tools, so both read a basho the same way.
const Live = (() => {
  // Lays the automatic bouts over a basho file. A day typed into the basho file by hand always wins.
  function merge(file, live) {
    if (!live) return file;
    return {
      ...file,
      bouts: { ...live.bouts, ...file.bouts },
      visitors: { ...live.visitors, ...file.visitors },
      playoff: file.playoff || live.playoff || null,
    };
  }
  return { merge };
})();
if (typeof module !== 'undefined') module.exports = Live;
