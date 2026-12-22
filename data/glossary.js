// Sumo words. The first time one appears in a news pop-up it gets a dotted line, and a tap explains it. The full list is under More.
// Word, explanation, then other spellings if any. Start with a capital, end with a full stop, two short sentences at most.
// A word in EVERYDAY is only in the list, not underlined, because everyone in the league knows it.
const GLOSSARY = [
  ['Banzuke', 'The official ranking list, published before every basho.'],
  ['Basho', 'A tournament. There are six a year, 15 days each.'],
  ['Heya', 'A stable, where wrestlers live and train together under a stablemaster.', 'stable', 'stablemaster'],
  ['Jūryō', 'The second division, just below makuuchi. Wrestlers are paid a salary from here up.'],
  ['Kachi-koshi', 'A winning record: at least 8 wins in 15 bouts.', 'winning record'],
  ['Kadoban', 'An ōzeki who had a losing record last time. Another one costs him the rank.'],
  ['Kimarite', 'The winning technique of a bout.'],
  ['Kinboshi', 'A maegashira beating a yokozuna. It means a bonus for the rest of his career, and an extra point in our league.'],
  ['Komusubi', 'The fourth-highest rank, the lowest of the san\'yaku.'],
  ['Maegashira', 'The regular ranks of the top division, from M1 down to about M17.'],
  ['Make-koshi', 'A losing record: 8 or more losses in 15 bouts. It usually means a lower rank next time.', 'losing record'],
  ['Makuuchi', 'The top division, 42 wrestlers. Our picks come from here.'],
  ['Makushita', 'The third division, right below jūryō. No salary yet.'],
  ['Ōzeki', 'The second-highest rank, right below yokozuna.'],
  ['Rikishi', 'A sumo wrestler.'],
  ['Sandanme', 'The fourth division, two levels below the paid ranks.'],
  ['San\'yaku', 'The ranks above maegashira: komusubi, sekiwake, ōzeki, and yokozuna in the wider sense.'],
  ['Sekiwake', 'The third-highest rank, one step below ōzeki.'],
  ['Senshūraku', 'The last day of a basho, day 15.'],
  ['Shikona', 'A ring name.', 'ring name'],
  ['Shiko', 'The classic leg stomp, sumo\'s most basic exercise.'],
  ['Torikumi', 'A bout, or the list of bouts for a day.'],
  ['Watashikomi', 'A winning technique: grab the thigh with one hand and push him over with the body.'],
  ['Yokozuna', 'The highest rank. A yokozuna cannot be demoted, and is expected to retire when no longer strong enough.'],
  ['Yūshō', 'The championship. It goes to the most wins, with a playoff if there is a tie.'],
];
const EVERYDAY = ['Banzuke', 'Basho', 'Heya', 'Rikishi', 'Yokozuna'];
