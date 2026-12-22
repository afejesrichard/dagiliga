# Dagi Liga

The page at [dagiliga.site](https://dagiliga.site), served from `main` by GitHub Pages. Plain HTML, CSS and JavaScript with no build step.

| Where | What |
|---|---|
| `index.html`, `assets/` | The page itself. Normally no need to touch these during a season |
| `data/2027/<basho>.js` | One file per basho: banzuke, league links, teams, bouts, points, line-ups |
| `data/live/` | Bouts, results and points that arrive by themselves. Written by a workflow, do not edit |
| `data/news.js` | The news, each with a short text and a longer story for the pop-up. Front page: newest five shown, the rest under "See all news". Spoilers from the basho that is on need `after`, see the top of the file |
| `data/glossary.js` | Sumo words explained in the news pop-ups and under More |
| `data/season-2027.js` | The six basho with dates and venues |
| `data/rikishi.js`, `data/rikishi-qa.js` | Profiles from sumo.or.jp, and translated interviews |
| `data/managers.js` | Everyone in the league, and results of finished seasons |
| `2026/` | The archived 2026 season. The `dagi_liga_*_2026.html` files in the root only redirect there |
| `cards/` | Share cards from 2026, kept at their old addresses |

## During a basho

Everything goes into the basho file. Records, standings, the yūshō race, the countdown and the current day work themselves out.

**Bouts, results, points and line-ups arrive by themselves.** The Results workflow (`.github/workflows/results.yml`)
asks [Sumo-API](https://www.sumo-api.com) at 12:00 Budapest time for the day's results and the next day's bouts, and Fantasizr's
public league page at 15:00 for teams, points and line-ups. It saves them in `data/live/` and rebuilds the site. If anything is
missing it asks again every hour, and stops for the day once everything is in. Between the banzuke and day 1 it only looks at
15:00 who has joined. To run it at once: Actions, Results, Run workflow.

By hand, only to correct something, in the basho file:

1. A wrong or missing day: enter the whole day, and it replaces the automatic one.
   Top bout first: `bouts: { 1: [['Onosato', 'Yoshinofuji', '2-4', 'e', 'yorikiri'], ...] }`, with `'e'` or `'w'` for the winner's
   side and `'fusen'` for a default win.
2. A manager's points or line-ups: fill in `daily` or `lineups` for that manager, all days so far.
3. Run `node tools/check.js`, then commit.

Someone new on Fantasizr appears under the name they use there. Give them a line in `data/managers.js` for a short name and colour.

### No spoilers

People watch in the evening, sometimes days late, so a result only shows once the visitor says they have seen it: bout by bout,
or a whole day marked as watched. Records, the yūshō race, league points and rikishi pages count up to the last day before the
first unwatched one. New results are never shown by themselves. The marks are kept in the visitor's own browser.

## New basho

1. Copy the last basho file, and add a `<script>` line for it in `index.html`.
2. Enter the new banzuke and jūryō list (`node tools/fetch-profiles.js banzuke` prints both) and the new Fantasizr links, and empty the rest. Banzuke stories go into `data/news.js`.
3. Update `data/rikishi.js` from the JSA profiles, jūryō included, since visitors come from there
   (`node tools/fetch-profiles.js <ids>` prints the lines, and the interviews in Japanese): `RIKISHI_BASHOS`, each `last six bashos` field, and career records.
   A ring name change needs the new name there.

The page switches to the next basho by itself the day after senshūraku, or stays on the last one until the new file exists.
