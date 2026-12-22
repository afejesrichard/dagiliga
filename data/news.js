// The news on the front page. Sorted by date: the newest five show there, and all of them under "See all news".
// Tapping one opens the rikishi.
// id: the rikishi, who needs a profile in data/rikishi.js. src: where it was read, for checking later. It is not shown.
// Anything that gives away a result, a record or a withdrawal from the basho that is on needs `after`, so nobody is spoiled:
// after: ['hatsu', 8] shows it only to visitors who have watched up to and including day 8 of Hatsu.
const NEWS = [
  { date: '2026-12-22', id: 4230, title: 'Aonishiki is kadoban with a broken toe', text: 'The ōzeki is not back in full training yet, but aims to compete. He needs eight wins to keep the rank.',
    src: 'https://mediadogs.jp/2026/12/22/aonishiki-toe-fracture-hatsu-basho/' },
  { date: '2026-12-22', id: 3939, title: 'Kitanowaka is now Kitanofuji', text: "He takes the name of the late 52nd yokozuna, who helped him into sumo. It's back after 53 years, now at M12.",
    src: 'https://sumostats.com/news/stories/be703f39-5bc7-42a1-805f-5579a065184e' },
  { date: '2026-12-22', id: 2629, title: 'Tamawashi takes the selfie of the year', text: 'At 42 he squeezed over 30 wrestlers into one shot on the Okinawa tour, with Hoshoryu, Kirishima and Ura among them.',
    src: 'https://sumostats.com/news/stories/78d2b1d1-4892-4088-bf8b-9a980ddee280' },
  { date: '2026-12-21', id: 4358, title: 'Asahifuji, 46 wins and 4 losses', text: 'Seven basho from his debut to the top division, a record pace. He starts at the very bottom, M17.',
    src: 'https://sumostats.com/news/stories/8e2bf134-f56b-4877-82b3-d4a93b86ee3b' },
  { date: '2026-12-21', id: 3682, title: 'Asanoyama is a sekiwake again', text: 'Back at the rank for the first time in 32 basho, after three winning records in a row.',
    src: 'https://sumostats.com/news/stories/bcc0f5df-070a-49c5-9a6e-70b1817979b0' },
  { date: '2026-12-21', id: 3761, title: 'Wakatakakage is back in makuuchi', text: 'Emergency surgery on his left leg cost him two basho. He won the jūryō title 14-1 and returns at M13.',
    src: 'https://sumostats.com/news/stories/ea0a7510-2e25-4c8c-a273-f1e97c1f6d13' },
  { date: '2026-12-21', id: 3371, title: 'Wakamotoharu returns to komusubi', text: 'He went 13-2 in Kyūshū and only lost the yūshō in a playoff with Onosato.',
    src: 'https://sumo.or.jp/EnHonbashoBanzuke/index/' },
  { date: '2026-12-16', id: 3842, title: 'Hoshoryu wants his first yūshō as yokozuna', text: 'Eleven basho at the rank without one so far. He says the knee he had surgery on in July no longer hurts.',
    src: 'https://sumostats.com/news/stories/f35479d0-75cb-479d-95ae-892a87983a53' },
  { date: '2026-12-15', id: 3553, title: 'Shonannoumi is marrying into a rival family', text: "His bride is Sadanoumi's younger sister. Once they are brothers-in-law, the two can only meet in a playoff.",
    src: 'https://sumostats.com/news/stories/b4fa328d-1ee9-4a65-9c44-3d36d8d6b15c' },
  { date: '2026-12-13', id: 4227, title: 'Onosato is after three in a row', text: 'Nobody has won three straight yūshō since Hakuhō in 2015. On tour he beat Asanoyama 9-4 in practice bouts.',
    src: 'https://sumostats.com/news/stories/dc685d4b-29fb-4091-ae6e-9d465999cec4' },
];
