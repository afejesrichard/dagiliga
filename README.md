# Dagi Liga

The page at [dagiliga.site](https://dagiliga.site), served from `main` by GitHub Pages. Plain HTML, CSS and JavaScript with no build step.

| Where | What |
|---|---|
| `index.html`, `assets/` | The page itself. Normally no need to touch these during a season |
| `data/2027/<basho>.js` | One file per basho: banzuke, league links, teams, bouts, points, line-ups |
| `data/live/` | Bouts and results that arrive by themselves. Written by a workflow, do not edit |
| `data/season-2027.js` | The six basho with dates and venues |
| `data/rikishi.js`, `data/rikishi-qa.js` | Profiles from sumo.or.jp, and translated interviews |
| `data/managers.js` | Everyone in the league, and results of finished seasons |
| `2026/` | The archived 2026 season. The `dagi_liga_*_2026.html` files in the root only redirect there |
| `cards/` | Share cards from 2026, kept at their old addresses |

## During a basho

Everything goes into the basho file. Records, standings, the yūshō race, the countdown and the current day work themselves out.

**Bouts and results arrive by themselves.** The Results workflow (`.github/workflows/results.yml`) asks
[Sumo-API](https://www.sumo-api.com) every ten minutes while makuuchi is on and hourly otherwise, saves what is new in
`data/live/` and rebuilds the site. Open pages pick it up without a reload. To run it at once: Actions, Results, Run workflow.

By hand:

1. Points from Fantasizr: add the day to each manager's list in `daily`.
2. Line-up changes: add the day it starts to `lineups`.
3. Only if a day is wrong or missing: enter the whole day in the basho file, and it replaces the automatic one.
   Top bout first: `bouts: { 1: [['Onosato', 'Yoshinofuji', '2-4', 'e', 'yorikiri'], ...] }`, with `'e'` or `'w'` for the winner's
   side and `'fusen'` for a default win. Jūryō visitors go into `visitors`.
4. Run `node tools/check.js`, then commit.

Results stay hidden until a visitor asks for them. That default is `NO_SPOILERS` in `assets/app.js`; whoever has
used the switch keeps their own choice.

## New basho

1. Copy the last basho file, and add a `<script>` line for it in `index.html`.
2. Enter the new banzuke, the new Fantasizr links and a few headlines, and empty the rest.
3. Update `data/rikishi.js` from the JSA profiles: `RIKISHI_BASHOS`, each `last six bashos` field, and career records.
   A ring name change needs the new name there.

The page switches to the next basho by itself the day after senshūraku, or stays on the last one until the new file exists.
