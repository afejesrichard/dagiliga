// The 2027 season. Dates and venues: sumo.or.jp/EnTicket/year_schedule/ (read 21 December 2026).
// All dates are Japanese calendar days.
const SEASON = {
  year: 2027,
  bashos: [
    { id: 'hatsu',  name: 'Hatsu',  kanji: '初',   jp: '初場所',     city: 'Tokyo',   venue: 'Ryōgoku Kokugikan',      banzuke: '2026-12-21', start: '2027-01-10', end: '2027-01-24' },
    { id: 'haru',   name: 'Haru',   kanji: '春',   jp: '春場所',     city: 'Osaka',   venue: 'EDION Arena Osaka',      banzuke: '2027-03-01', start: '2027-03-14', end: '2027-03-28' },
    { id: 'natsu',  name: 'Natsu',  kanji: '夏',   jp: '夏場所',     city: 'Tokyo',   venue: 'Ryōgoku Kokugikan',      banzuke: '2027-04-26', start: '2027-05-09', end: '2027-05-23' },
    { id: 'nagoya', name: 'Nagoya', kanji: '名',   jp: '名古屋場所', city: 'Nagoya',  venue: 'IG Arena',               banzuke: '2027-06-28', start: '2027-07-11', end: '2027-07-25' },
    { id: 'aki',    name: 'Aki',    kanji: '秋',   jp: '秋場所',     city: 'Tokyo',   venue: 'Ryōgoku Kokugikan',      banzuke: '2027-08-30', start: '2027-09-12', end: '2027-09-26' },
    { id: 'kyushu', name: 'Kyūshū', kanji: '九',   jp: '九州場所',   city: 'Fukuoka', venue: 'Fukuoka Kokusai Center', banzuke: '2027-11-01', start: '2027-11-14', end: '2027-11-28' },
  ],
};

// Each basho file in data/2027/ adds itself here.
const BASHO_FILES = {};
