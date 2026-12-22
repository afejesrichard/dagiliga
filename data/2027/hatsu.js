// Hatsu 2027. This is the file to edit during the basho; see README.md for the daily routine.
BASHO_FILES.hatsu = {
  joinUrl: 'https://www.fantasizr.com/joinleaguelink?league=5279277697728512&key=2a3eAaD3e6e88d52f3afaBe9Aaf258',
  leagueUrl: 'https://www.fantasizr.com/league/5279277697728512',

  // Makuuchi banzuke, sumo.or.jp, 21 December 2026: [rank, east id, west id]
  banzuke: [
    ['Y',   4227, 3842],
    ['O1',  3622, 3661],
    ['O2',  4230, null],
    ['S',   4055, 3682],
    ['K',   4191, 3371],
    ['M1',  4336, 4279],
    ['M2',  4112, 4093],
    ['M3',  3907, 4079],
    ['M4',  3616, 4175],
    ['M5',  3840, 3711],
    ['M6',  3265, 4187],
    ['M7',  3844, 3742],
    ['M8',  4120, 4171],
    ['M9',  3753, 3376],
    ['M10', 2629, 4108],
    ['M11', 3705, 4243],
    ['M12', 2775, 3939],
    ['M13', 3983, 3761],
    ['M14', 3594, 4232],
    ['M15', 3485, 4158],
    ['M16', 4267, 3207],
    ['M17', 4358, null],
  ],

  // Juryo, same source and form. Visitors to makuuchi come from here, with their profiles.
  juryo: [
    ['J1',  3988, 3933],
    ['J2',  4285, 4101],
    ['J3',  3803, 3255],
    ['J4',  4231, 3990],
    ['J5',  4121, 4142],
    ['J6',  4116, 3521],
    ['J7',  3367, 4165],
    ['J8',  3743, 3969],
    ['J9',  3553, 3927],
    ['J10', 3620, 2890],
    ['J11', 4095, 3818],
    ['J12', 3984, 4302],
    ['J13', 4287, 2565],
    ['J14', 4123, 4356],
  ],

  // Short stories shown on the front page. Tapping one opens the rikishi.
  headlines: [
    { id: 4358, title: 'Asahifuji, 46 wins and 4 losses', text: 'Seven basho from his debut to the top division, a record pace. He starts at the very bottom, M17.' },
    { id: 3682, title: 'Asanoyama is a sekiwake again', text: 'Back at the rank for the first time in 32 basho, after three winning records in a row.' },
    { id: 4230, title: 'Aonishiki is kadoban', text: 'A 7-8 in Kyūshū means the ōzeki needs eight wins here, or he loses the rank.' },
    { id: 3371, title: 'Wakamotoharu returns to komusubi', text: 'He went 13-2 in Kyūshū and only lost the yūshō in a playoff with Onosato.' },
    { id: 3939, title: 'Kitanowaka is now Kitanofuji', text: 'Same wrestler, new ring name. He moves up from M15 to M12.' },
  ],

  // Teams, points and line-ups come from Fantasizr by themselves. Fill these in only to correct a manager:
  // what is here replaces everything automatic for that manager. Teams: manager id -> team name.
  teams: {},
  // Fantasy points per day, Day 1 first: ricsi: [6, 4, 2]
  daily: {},
  // Line-ups shown on the bout cards. A day inherits the last one entered before it:
  // ricsi: { 1: ['Onosato', 'Ura', 'Abi', 'Oho'], 8: [...] }
  lineups: {},

  // Bouts per day, top bout first: [east, west, head-to-head, winner 'e' | 'w' | '', kimarite, note]
  // Records are worked out from the winners, so they never need typing. For a default win use kimarite 'fusen'.
  bouts: {},
  // Visitors who are not in the juryo list above: 'Nabatame': 'J1'
  visitors: {},
  // Filled in after senshuraku if needed: { winner: 'Onosato', loser: 'Wakamotoharu', kimarite: 'watashikomi' }
  playoff: null,
};
