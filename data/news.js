// The news on the front page. Sorted by date: the newest five show there, and all of them under "See all news".
// Tapping the text opens the longer story, tapping the photo opens the rikishi.
// text: one or two short sentences for the list. more: two or three paragraphs for the pop-up.
// Difficult sumo words there are explained by data/glossary.js. Add new ones to it.
// id: the rikishi, who needs a profile in data/rikishi.js. src: where it was read, linked from the pop-up.
// Anything that gives away a result, a record or a withdrawal from the basho that is on needs `after`, so nobody is spoiled:
// after: ['hatsu', 8] shows it only to visitors who have watched up to and including day 8 of Hatsu.
const NEWS = [
  { date: '2026-12-31', id: 3661, title: 'Kotozakura hopes for a breakthrough year', text: 'The ōzeki ended 2026 with a 6-4 in practice, and wants a second yūshō and a higher rank.',
    src: 'https://sumostats.com/news/stories/83bab585-e1bf-41e9-b51b-08253097a3d5',
    more: [
      "On New Year's Eve Kotozakura had ten practice bouts with Kotoshoho, who trains at the same stable, and won six. He worked on getting his right hand, or both, on the inside.",
      "2026 was not his best year. He had ten wins in March, then pulled out in the middle of the May basho with a back injury and was kadoban in July. He saved his rank, and finished the year with three winning records in a row.",
      "His only yūshō so far was in Kyūshū in 2024.",
    ] },
  { date: '2026-12-31', id: 3761, title: 'Wakatakakage nearly lost his leg, now he is back', text: 'Four operations, two missed basho, then a 14-1 in jūryō. He returns to makuuchi at M13.',
    src: 'https://sumostats.com/news/stories/4ab44cbd-e6a8-4c89-84fe-2e7f0a16ca84',
    more: [
      "Wakatakakage won the yūshō in May as a komusubi. Shortly before the July basho he developed compartment syndrome in his left thigh, and needed four operations to avoid an amputation.",
      "His wife stayed with him in hospital for three weeks while he could not move. His older brother Wakamotoharu came by with food and anime merchandise to cheer him up.",
      "In November he came back in jūryō and won the title at once. He calls it a stepping stone, and says there are still things to work on.",
    ] },
  { date: '2026-12-30', id: 2629, title: 'A baseball legend salutes Tamawashi', text: 'He has fought more makuuchi bouts than anyone in history. Hiromitsu Ochiai says nobody will catch up with him.',
    src: 'https://sumostats.com/news/stories/a4882b9a-3c87-4fdb-b44f-ee67049fe674',
    more: [
      "Tamawashi took the all-time record in March, with his 1,471st bout in the top division. Ochiai, one of the greatest hitters in Japanese baseball, praised him for it on his YouTube channel.",
      "Tamawashi is 42. He dropped to jūryō for a short while this summer, came back up, and won ten bouts and the fighting spirit prize in Kyūshū. In January he is at M10.",
    ] },
  { date: '2026-12-29', id: 4191, title: 'Fujinokawa shows his little brother who is boss', text: 'Oikari starts in jūryō in January. In practice he won one of eight bouts against his big brother.',
    src: 'https://sumostats.com/news/stories/b0f0fe99-5b66-4c23-8106-fc82519f317c',
    more: [
      "Fujinokawa is 21, Oikari 19, and they train at the same stable, Isenoumi. On 29 December Fujinokawa won 12 of his 13 practice bouts, most of them against his brother. Oikari said his body is moving, but he just cannot win.",
      "Oikari wants to be in makuuchi within a year, faster than the four basho his brother needed from jūryō. About 300 guests came to his promotion party in Kyoto two days earlier.",
      "Fujinokawa won three special prizes in 2026. His goal for 2027 is to stay among the san'yaku.",
    ] },
  { date: '2026-12-28', id: 3622, title: 'Kirishima is the best rikishi of 2026', text: 'Nobody won more bouts this year: 65. In 2027 he wants three yūshō and the rank of yokozuna.',
    src: 'https://sumostats.com/news/stories/d54744df-9bd8-4f4d-86ad-e278980d67a1',
    more: [
      "The sports paper Hochi gives the award every year, and the jury chose Kirishima by four votes to one. He also won it in 2023, and no other active wrestler has it twice.",
      "He won the yūshō in March, got his ōzeki rank back with it, and had a winning record in all six basho. He is still not satisfied: he says he had chances to win two or three, and only won once.",
      "He is also getting ready for a party. His wedding celebration with his wife Horan is in Tokyo on 14 February.",
    ] },
  { date: '2026-12-26', id: 3803, title: 'Enho lied to the nurses to save his career', text: 'Doctors wanted to operate on his injured spine, which would have ended it. In January he is at J3.',
    src: 'https://sumostats.com/news/stories/8430ac7b-2e78-4a73-87cc-8e80997bde79',
    more: [
      "Enho told the story on a YouTube show this week. In May 2023 he lost the feeling below his neck after a bout and was taken to hospital with a spinal cord injury. The operation the doctors advised would have meant the end of sumo for him.",
      "He refused, and admits he told the nurses he was doing better than he was. He started practice again that December, missed seven basho in a row, and came back in July 2024 in the lowest division.",
      "He lost that first bout, but heard the crowd cheer his name and thought: this is where I belong. In Kyūshū he went 11-4 in jūryō. At 106 kg he is the lightest in the top two divisions.",
    ] },
  { date: '2026-12-25', id: 3842, title: 'Hoshoryu goes 15-0 in training', text: 'Back to practice bouts after the tour, and not one loss. He is still waiting for his first yūshō as yokozuna.',
    src: 'https://sumostats.com/news/stories/6e449be8-4a0d-4f1a-9991-6bf2b83e3e72',
    more: [
      "Hoshoryu beat stablemates fifteen times in a row on Christmas Day, staying low and pushing them upright with thrusts to the throat. Two days earlier he had to skip practice with a fever after a flu vaccine.",
      "He had surgery on his right knee in late July and came back in Kyūshū with a 9-6. He says the knee no longer hurts.",
      "Eleven basho as yokozuna without a yūshō equals the longest wait since 1958. After the new year he plans to train at other stables too.",
    ] },
  { date: '2026-12-23', id: 4055, title: 'Atamifuji now weighs 205 kilos', text: 'He gained seven more, and shares the title of heaviest with Kazuma from jūryō.',
    src: 'https://sumostats.com/news/stories/1e60331b-6b35-48d4-8168-973eec928637',
    more: [
      "The wrestlers were weighed before the January basho. Atamifuji and Kazuma both stood at 205 kg, the most in the top two divisions. The lightest is Enho in jūryō, with 106 kg.",
      "Atamifuji won 11 bouts in Kyūshū and is still looking for his first yūshō. If he gets it now, he will be the first winner over 200 kg since Ichinojo in July 2022.",
      "Onosato went the other way and lost three kilos, down to 185. The average in makuuchi is 158.9 kg.",
    ] },
  { date: '2026-12-23', id: 3371, title: 'Wakamotoharu wants revenge on Onosato', text: 'They are expected to meet on day 1, after the playoff he lost in Kyūshū. He is back at komusubi.',
    src: 'https://sumostats.com/news/stories/4490237d-93ef-49df-9111-7b7e036541bc',
    more: [
      "Wakamotoharu went 13-2 in Kyūshū, the best record of his career, and lost only the playoff to Onosato. It brought him back to komusubi for the first time in five basho.",
      "On 23 December he had his first practice bouts since the tour. He won three of eleven against Kirishima, who came to visit, and others. One of the three was against the ōzeki himself, with his favourite left-hand grip.",
      "He says he has to wrestle in a way that fits the rank, and that he still has a lot to study.",
    ] },
  { date: '2026-12-22', id: 4230, title: 'Aonishiki is kadoban with a broken toe', text: 'The ōzeki is not back in full training yet, but aims to compete. He needs eight wins to keep the rank.',
    src: 'https://mediadogs.jp/2026/12/22/aonishiki-toe-fracture-hatsu-basho/',
    more: [
      "Aonishiki broke the middle toe of his right foot around day 8 in Kyūshū, fought on and finished 7-8. He then missed the whole winter tour for treatment.",
      "On 22 December he said he is still on basic exercises and has not gone back to full training. He is aiming to compete in January, but says not rushing matters most, and he will decide together with his stablemaster.",
      "It is his second time as kadoban. A broken toe on the other foot in March led to the first.",
    ] },
  { date: '2026-12-22', id: 4227, title: 'Onosato wants the full set', text: 'January and July are the only basho he has never won. Three yūshō in a row would be the first since Hakuhō in 2015.',
    src: 'https://sumostats.com/news/stories/656d516a-5acc-4a86-b0b4-0e0022ff5869',
    more: [
      "Onosato has seven yūshō, but none from January or July. Winning both in 2027 would complete his collection of all six basho. He would also like to win one without a single loss, which he has never done.",
      "He won in September and November, after a shoulder injury spoiled the first half of the year. Nobody has won three in a row since Hakuhō in 2015.",
      "On the winter tour he beat Asanoyama 9-4 and Atamifuji 6-4 in practice bouts.",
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
  { date: '2026-12-15', id: 3553, title: 'Shonannoumi is marrying into a rival family', text: "His bride is Sadanoumi's younger sister. Once they are brothers-in-law, the two can only meet in a playoff.",
    src: 'https://sumostats.com/news/stories/b4fa328d-1ee9-4a65-9c44-3d36d8d6b15c',
    more: [
      "Shonannoumi announced the engagement on the winter tour on 15 December. They have been together for about five years. It started when he had a concussion in 2021, and Sadanoumi's family found him a clinic.",
      "He proposed after winning the jūryō title in July. They will register the marriage before the January basho, and the wedding party is on 6 February.",
      "Close relatives are never matched in regular bouts, so the two have probably met for the last time in a basho. The day after the news they had an exhibition bout, and Shonannoumi won.",
    ] },
];
