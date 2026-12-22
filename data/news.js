// The news on the front page. Sorted by date: the newest five show there, and all of them under "See all news".
// Tapping the text opens the longer story, tapping the photo opens the rikishi.
// text: one or two short sentences for the list. more: two or three paragraphs for the pop-up.
// Difficult sumo words there are explained by data/glossary.js. Add new ones to it.
// id: the rikishi, who needs a profile in data/rikishi.js. src: where it was read, linked from the pop-up.
// Anything that gives away a result, a record or a withdrawal from the basho that is on needs `after`, so nobody is spoiled:
// after: ['hatsu', 8] shows it only to visitors who have watched up to and including day 8 of Hatsu.
const NEWS = [
  { date: '2026-12-22', id: 4230, title: 'Aonishiki is kadoban with a broken toe', text: 'The ōzeki is not back in full training yet, but aims to compete. He needs eight wins to keep the rank.',
    src: 'https://mediadogs.jp/2026/12/22/aonishiki-toe-fracture-hatsu-basho/',
    more: [
      "Aonishiki broke the middle toe of his right foot around day 8 in Kyūshū, fought on and finished 7-8. He then missed the whole winter tour for treatment.",
      "On 22 December he said he is still on basic exercises and has not gone back to full training. He is aiming to compete in January, but says not rushing matters most, and he will decide together with his stablemaster.",
      "It is his second time as kadoban. A broken toe on the other foot in March led to the first.",
    ] },
  { date: '2026-12-22', id: 3939, title: 'Kitanowaka is now Kitanofuji', text: "He takes the name of the late 52nd yokozuna, who helped him into sumo. It's back after 53 years, now at M12.",
    src: 'https://sumostats.com/news/stories/be703f39-5bc7-42a1-805f-5579a065184e',
    more: [
      "The first Kitanofuji was the 52nd yokozuna, who later founded the stable that is now Hakkaku. He died in November 2024, aged 82. Nobody had used the name in the ring for 53 years.",
      "The new Kitanofuji met him in junior high school and saw him as a grandfather figure, who also helped him into professional sumo. His stablemaster offered him the name after a 9-6 in Kyūshū, his first winning record in makuuchi.",
      "He promises to repay the late yokozuna with wins.",
    ] },
  { date: '2026-12-22', id: 2629, title: 'Tamawashi takes the selfie of the year', text: 'At 42 he squeezed over 30 wrestlers into one shot on the Okinawa tour, with Hoshoryu, Kirishima and Ura among them.',
    src: 'https://sumostats.com/news/stories/78d2b1d1-4892-4088-bf8b-9a980ddee280',
    more: [
      "The winter tour ended in Uruma, Okinawa, on 19 and 20 December. The hall had only one entrance for the ring-entering ceremony, so the wrestlers of both sides had to wait together, and Tamawashi took out a phone.",
      "He has a hand on Kotozakura's shoulder in the picture, with Hoshoryu, Kirishima, Hakunofuji and Ura somewhere in the crowd. The photo went up on Instagram, and fans praised his skills as a photographer.",
    ] },
  { date: '2026-12-21', id: 4358, title: 'Asahifuji, 46 wins and 4 losses', text: 'Seven basho from his debut to the top division, a record pace. He starts at the very bottom, M17.',
    src: 'https://sumostats.com/news/stories/8e2bf134-f56b-4877-82b3-d4a93b86ee3b',
    more: [
      "The old record from debut to makuuchi was nine basho, shared by Jokoryu, Takerufuji and Aonishiki. Asahifuji needed seven. It is the fastest since the calendar went to six basho a year in 1958, not counting those who start higher up as amateur champions.",
      "He spent only one basho in jūryō and won 13 of his 15 bouts there. His stablemaster at Isegahama wants him to put on about ten more kilos of muscle.",
      "Asahifuji's own target is simple: yokozuna, of course.",
    ] },
  { date: '2026-12-21', id: 3682, title: 'Asanoyama is a sekiwake again', text: 'Back at the rank for the first time in 32 basho, after three winning records in a row.',
    src: 'https://sumostats.com/news/stories/bcc0f5df-070a-49c5-9a6e-70b1817979b0',
    more: [
      "Asanoyama was once an ōzeki, then fell all the way to sandanme twice, first after a suspension and then with a serious knee injury. Only Terunofuji had come back to sekiwake from that far down before.",
      "He got here with 10-5 in both September and November. He turns 33 in March, and says this is not where he is aiming, because there is a higher rank above. First he wants to hold on to his place in san'yaku.",
      "The usual guideline for ōzeki is 33 wins over three basho.",
    ] },
  { date: '2026-12-21', id: 3761, title: 'Wakatakakage is back in makuuchi', text: 'Emergency surgery on his left leg cost him two basho. He won the jūryō title 14-1 and returns at M13.',
    src: 'https://sumostats.com/news/stories/ea0a7510-2e25-4c8c-a273-f1e97c1f6d13',
    more: [
      "Wakatakakage won the yūshō in May as a komusubi, beating Kirishima in a playoff. Shortly before the July basho he developed acute compartment syndrome in his left leg. Several operations saved the leg, and his life.",
      "He missed two basho and dropped to jūryō. In November he won his first nine bouts there, lost only once and took the title on the last day.",
      "The brothers nearly made it a double: Wakamotoharu lost the makuuchi playoff on the same day.",
    ] },
  { date: '2026-12-21', id: 3371, title: 'Wakamotoharu returns to komusubi', text: 'He went 13-2 in Kyūshū and only lost the yūshō in a playoff with Onosato.',
    src: 'https://sumostats.com/news/stories/ea0a7510-2e25-4c8c-a273-f1e97c1f6d13',
    more: [
      "The 13-2 in Kyūshū was the best record of his career. It took him to a playoff with Onosato, who won it by watashikomi for his seventh yūshō.",
      "A win would have made it a day for the family, since his younger brother Wakatakakage took the jūryō title in the same basho.",
      "Wakamotoharu was last a komusubi in March, when he went 3-12. He is back on the west side, up from M7.",
    ] },
  { date: '2026-12-16', id: 3842, title: 'Hoshoryu wants his first yūshō as yokozuna', text: 'Eleven basho at the rank without one so far. He says the knee he had surgery on in July no longer hurts.',
    src: 'https://sumostats.com/news/stories/f35479d0-75cb-479d-95ae-892a87983a53',
    more: [
      "Hoshoryu could not finish three basho in a row this year, and had surgery on his right knee in late July. He came back in November with a 9-6 and fought all 15 days for the first time in four basho.",
      "Eleven basho as yokozuna without a yūshō equals the longest wait since 1958. If he wins in January, at his twelfth, he ties Kashiwado and Asashio for the slowest first title at the rank.",
      "He says the knee is pain-free, he needs less tape, and he has gone back to basics such as shiko.",
    ] },
  { date: '2026-12-15', id: 3553, title: 'Shonannoumi is marrying into a rival family', text: "His bride is Sadanoumi's younger sister. Once they are brothers-in-law, the two can only meet in a playoff.",
    src: 'https://sumostats.com/news/stories/b4fa328d-1ee9-4a65-9c44-3d36d8d6b15c',
    more: [
      "Shonannoumi announced the engagement on the winter tour on 15 December. They have been together for about five years. It started when he had a concussion in 2021, and Sadanoumi's family found him a clinic.",
      "He proposed after winning the jūryō title in July. They will register the marriage before the January basho, and the wedding party is on 6 February.",
      "Close relatives are never matched in regular bouts, so the two have probably met for the last time in a basho. The day after the news they had an exhibition bout, and Shonannoumi won.",
    ] },
  { date: '2026-12-13', id: 4227, title: 'Onosato is after three in a row', text: 'Nobody has won three straight yūshō since Hakuhō in 2015. On tour he beat Asanoyama 9-4 in practice bouts.',
    src: 'https://sumostats.com/news/stories/dc685d4b-29fb-4091-ae6e-9d465999cec4',
    more: [
      "Onosato won in September with 12 wins and in November with 13, after a shoulder injury spoiled the first half of the year. He picked the kanji for hardship as his word for 2026.",
      "Two weeks into the winter tour he had 13 practice bouts with Asanoyama and won nine, their first training together since spring 2024. Two days later he beat Atamifuji 6-4.",
      "He has never won the January basho. He says he wants to do something he has not done before, and that it starts with a body that lasts all 15 days.",
    ] },
];
