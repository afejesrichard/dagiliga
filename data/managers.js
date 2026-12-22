// Everyone who has ever fielded a team. `id` is the key used in the season and basho files.
// `fantasizr` is the display name there, if it is not the same as `name`: that is how points find their manager.
const MANAGERS = [
  {id: "marton", name: "Márton Váradi", short: "Márton", color: "#e94560"},
  {id: "csilla", name: "Csilla Virág", short: "Csilla", color: "#ff6b6b"},
  {id: "sandor", name: "Sándor Szilágyi", short: "Sándor", color: "#577590"},
  {id: "terez", name: "Tarján Teréz", short: "Teréz", color: "#f15bb5"},
  {id: "ricsi", name: "Richard Fejes", short: "Ricsi", color: "#f9c74f"},
  {id: "mark", name: "Márk Vrabély", short: "Márk", color: "#f8961e"},
  {id: "matyas", name: "Mátyás Fazakas", short: "Mátyás", color: "#4ecdc4"},
  {id: "dorka", name: "Dorka FJ", short: "Dorka", color: "#9b5de5"},
  {id: "dj", name: "DJ_Pongo_Pongo", fantasizr: "rhjakab", short: "DJ_Pongo", color: "#43aa8b"},
  {id: "radish", name: "Radish Master 888", short: "Radish", color: "#90be6d"},
  {id: "riki", name: "Riki San", short: "Riki San", color: "#e07a5f"},
];

// Finished seasons. Scores are fantasy points per basho; leave a basho out if the manager did not play.
const PAST_SEASONS = [
  { year: 2026, url: '2026/', bashos: ['hatsu', 'haru', 'natsu', 'nagoya', 'aki', 'kyushu'], results: {
    marton: { scores: { hatsu: 87 },
      teams: { hatsu: "Szentendre Szumo" } },
    csilla: { scores: { hatsu: 87, haru: 69, natsu: 54, nagoya: 56, aki: 59, kyushu: 65 },
      teams: { hatsu: "greatest sumo team ever", haru: "greatest sumo team ever", natsu: "best sumo team ever", nagoya: "greatest sumo team ever", aki: "best sumo team ever (?)", kyushu: "best sumo team ever" } },
    sandor: { scores: { hatsu: 86, haru: 57, natsu: 70, nagoya: 84, aki: 62, kyushu: 59 },
      teams: { hatsu: "DigiDagi", haru: "DigiDagi", natsu: "DigiDagi", nagoya: "DigiDagi", aki: "DigiDagi", kyushu: "DigiDagi" } },
    terez: { scores: { hatsu: 86, haru: 55, nagoya: 57 },
      teams: { hatsu: "Szusizabálók", haru: "Szusizabálók", nagoya: "Boby" } },
    ricsi: { scores: { hatsu: 83, haru: 69, natsu: 83, nagoya: 71, aki: 57, kyushu: 55 },
      teams: { hatsu: "Tokazachi KSE", haru: "Tokazachi KSE", natsu: "Tokazachi KSE", nagoya: "Tokazachi Kövér Sportegyesület (TKS)", aki: "Tokazachi Kövér Sportegyesület (TKSE)", kyushu: "Tokazachi KSE" } },
    mark: { scores: { hatsu: 82, haru: 67, natsu: 80, nagoya: 86, aki: 70, kyushu: 55 },
      teams: { hatsu: "Sumo", haru: "相撲", natsu: "Σούμο", nagoya: "ᠪᠥᠬᠡ", aki: "сумо", kyushu: "はは、相撲ですらないよ" } },
    matyas: { scores: { hatsu: 78, haru: 73, natsu: 58, nagoya: 72, aki: 62, kyushu: 63 },
      teams: { hatsu: "Tokyo Töpörtyűk", haru: "Tokyo Töpörtyűk", natsu: "Tokyo Töpörtyűk", nagoya: "Tokyo Töpörtyűk", aki: "Tokyo Töpörtyűk", kyushu: "Tokyo Töpörtyűk" } },
    dorka: { scores: { hatsu: 70, haru: 72, natsu: 64, nagoya: 73, aki: 64, kyushu: 62 },
      teams: { hatsu: "Tokások", haru: "Tokások", natsu: "Tokások", nagoya: "Tokások", aki: "Tokások", kyushu: "Tokások" } },
    dj: { scores: { hatsu: 70, haru: 69, natsu: 70, nagoya: 69, aki: 64, kyushu: 73 },
      teams: { hatsu: "Kövér utcai Uszoda", haru: "Kövér utcai Uszoda", natsu: "Kövér utcai Uszoda (szakvezető: Ferenczy Dzsákomó)", nagoya: "Kövér utcai Uszoda", aki: "Kövér utcai Uszoda", kyushu: "Kövér utcai Uszoda" } },
    radish: { scores: { hatsu: 58, aki: 59, kyushu: 62 },
      teams: { hatsu: "Kalória defecit Defeaters", aki: "Abszolút Túlsúly 💪", kyushu: "Mass moves Mass" } },
    riki: { scores: { kyushu: 59 },
      teams: { kyushu: "Famichiki Chikos Club" } },
  },
  // Csilla's Nagoya score is 36 as played + 20 credited for five days without a lineup (see the Nagoya report).
  notes: { 'csilla.nagoya': '36 scored, 20 credited for Days 1 to 5' } },
];
