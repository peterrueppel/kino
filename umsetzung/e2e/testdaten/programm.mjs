/**
 * Definierter Testdatenstand für lokale Tests, orientiert an den deutschen Kinostarts und Kinocharts im Dezember 2026.
 * Titel, Laufzeit, Altersfreigabe und Filmplakat stammen von kino.de, filmstarts.de und themoviedb.org (Stand 25.12.2026).
 * Säle, Spielzeiten, Preise, Werbung und Verleihvorgaben sind erfunden.
 *
 * Filmplakate sind urheberrechtlich geschützt: Hier stehen nur Adressen, die Bilder gehören nicht ins Repository.
 */
const WERBUNG = [
  { titel: 'Stadtwerke', dauer: 'PT45S' },
  { titel: 'Limonade', dauer: 'PT1M15S' },
  { titel: 'Trailer: Demnächst im Kino', dauer: 'PT10M' },
];
const FAMILIENWERBUNG = [
  { titel: 'Freizeitpark', dauer: 'PT1M' },
  { titel: 'Trailer: Familienfilme', dauer: 'PT7M' },
];

export const FILME = {
  avengers: {
    titel: 'Avengers: Doomsday',
    minuten: 165,
    altersfreigabe: 'FSK12',
    verleihvorgaben: [
      'Mindestens zwei Wochen im größten Saal',
      'Täglich eine Vorstellung um 20 Uhr',
    ],
    werbung: WERBUNG,
    filmplakat:
      'https://smba.kino.de/6b/cd/44/f8108c7af3984449cbf21107ff_cmUgMTUwIDIxNQM2ZGYwNzM0OWYxZg==_movie-poster-de-430043',
  },
  dune: {
    titel: 'Dune: Part 3',
    minuten: 151,
    altersfreigabe: 'FSK12',
    verleihvorgaben: ['Täglich eine Abendvorstellung'],
    werbung: WERBUNG,
    filmplakat:
      'https://smba.kino.de/5e/3a/52/56ffac2328cb1966fcaebfde8d_cmUgMTUwIDIxNQM1YTVmMjgxNmFmOA==_movie-poster-de-499552',
  },
  panem: {
    titel: 'Die Tribute von Panem: Sunrise on the Reaping',
    minuten: 158,
    altersfreigabe: 'FSK12',
    werbung: WERBUNG,
    filmplakat:
      'https://smba.kino.de/b8/0a/45/d8c2f60c4ee00c1798edeb3f48_cmUgMTUwIDIxNQNiYWQyMGUwN2ViNA==_movie-poster-de-500108',
  },
  jumanji: {
    titel: 'Jumanji: Open World',
    minuten: 121,
    altersfreigabe: 'FSK12',
    werbung: WERBUNG,
    filmplakat: 'https://image.tmdb.org/t/p/w300_and_h450_face/vUe0iqxOCxZ5SJmr5G7zaK3P36l.jpg',
  },
  verhext: {
    titel: 'Wie Verhext',
    minuten: 109,
    altersfreigabe: 'FSK6',
    werbung: FAMILIENWERBUNG,
    filmplakat:
      'https://smba.kino.de/bc/a5/af/f51e92bc36a2ac95ab8a97501d_cmUgMTUwIDIxNQNiNWZlYjZhNTg3MQ==_movie-poster-de-567787',
  },
  lieblingsmenschen: {
    titel: 'Lieblingsmenschen',
    minuten: 108,
    // kino.de widerspricht sich (FSK 6 und „ab 12 Jahren“), hier gilt die strengere Angabe.
    altersfreigabe: 'FSK12',
    werbung: WERBUNG,
    filmplakat:
      'https://smba.kino.de/de/42/c5/c28248c30478eeed5a20cb608d_cmUgMTUwIDIxNQNkMmMyYzRlZDJiOA==_movie-poster-de-482547',
  },
  ebenezer: {
    titel: 'Ebenezer – Eine Weihnachtsgeschichte',
    minuten: 115,
    altersfreigabe: 'FSK12',
    werbung: WERBUNG,
    filmplakat:
      'https://smba.kino.de/94/a8/8e/436058eeaf8e16088ca3aae3d7_cmUgMTUwIDIxNQM5ODQwZWYxOGFhZA==_movie-poster-de-560591',
  },
  asterix: {
    titel: 'Asterix und das Königreich Nubien',
    minuten: 86,
    altersfreigabe: 'FSK0',
    werbung: FAMILIENWERBUNG,
    filmplakat:
      'https://smba.kino.de/ac/af/08/233dcfed6721ea35cc7c02dbf0_cmUgMTUwIDIxNQNhZjJkZTdlNTcyZg==_movie-poster-de-530909',
  },
  kater: {
    titel: 'Der Kater mit Hut',
    minuten: 107,
    altersfreigabe: 'FSK6',
    werbung: FAMILIENWERBUNG,
    filmplakat:
      'https://de.web.img2.acsta.net/c_310_420/img/d2/f1/d2f1e79785580a4a41abd23c8ec245c9.jpg',
  },
  angryBirds: {
    titel: 'Angry Birds 3 – Der Film',
    minuten: 96,
    altersfreigabe: 'FSK6',
    werbung: FAMILIENWERBUNG,
    filmplakat: 'https://image.tmdb.org/t/p/w300_and_h450_face/gMKUsOu0cZNfkDb6h7boAyKqiUB.jpg',
  },
  festlaender: {
    titel: 'Der Festländer',
    minuten: 102,
    altersfreigabe: 'FSK12',
    werbung: WERBUNG,
    filmplakat: 'https://image.tmdb.org/t/p/w300_and_h450_face/GtMzqttY4jn1x5rnHt7saLWKJC.jpg',
  },
  violentNight: {
    titel: 'Violent Night 2 – Eine tödliche Bescherung',
    minuten: 110,
    altersfreigabe: 'FSK16',
    verleihvorgaben: ['Nicht vor 20 Uhr'],
    werbung: WERBUNG,
    filmplakat: 'https://image.tmdb.org/t/p/w300_and_h450_face/AdhwnpF27Kdj3v051A4AFmkpVbj.jpg',
  },
};

/** Reihen von vorne nach hinten, je Reihe gleich viele Plätze. */
export const SAELE = {
  'Saal 1': { reihen: 14, plaetze: 18 },
  'Saal 2': { reihen: 10, plaetze: 14 },
  'Saal 3': { reihen: 8, plaetze: 12 },
  'Saal 4': { reihen: 6, plaetze: 10 },
};

// Tage der Kinowoche: 0 ist Donnerstag, 6 ist Mittwoch.
const TAEGLICH = [0, 1, 2, 3, 4, 5, 6];
const FREITAG = 1;
const SAMSTAG = 2;
const SONNTAG = 3;
const DIENSTAG = 5;
const WOCHENENDE = [SAMSTAG, SONNTAG];

/** Jede Kinowoche läuft dasselbe Programm. Ohne Art ist es eine Filmvorstellung. */
export const SPIELPLAN = [
  { saal: 'Saal 1', film: 'avengers', uhrzeit: '13:00', tage: TAEGLICH, preis: '11.00' },
  { saal: 'Saal 1', film: 'avengers', uhrzeit: '16:30', tage: TAEGLICH, preis: '13.00' },
  { saal: 'Saal 1', film: 'avengers', uhrzeit: '20:00', tage: TAEGLICH, preis: '15.00' },
  {
    saal: 'Saal 1',
    film: 'violentNight',
    uhrzeit: '23:30',
    tage: [FREITAG, SAMSTAG],
    preis: '12.00',
  },
  { saal: 'Saal 2', film: 'kater', uhrzeit: '11:00', tage: WOCHENENDE, preis: '8.50' },
  { saal: 'Saal 2', film: 'asterix', uhrzeit: '13:45', tage: TAEGLICH, preis: '8.50' },
  { saal: 'Saal 2', film: 'panem', uhrzeit: '16:15', tage: TAEGLICH, preis: '11.50' },
  { saal: 'Saal 2', film: 'dune', uhrzeit: '19:45', tage: TAEGLICH, preis: '14.00' },
  { saal: 'Saal 3', film: 'angryBirds', uhrzeit: '11:30', tage: WOCHENENDE, preis: '8.50' },
  { saal: 'Saal 3', film: 'jumanji', uhrzeit: '14:00', tage: TAEGLICH, preis: '10.00' },
  { saal: 'Saal 3', film: 'verhext', uhrzeit: '17:00', tage: TAEGLICH, preis: '10.00' },
  { saal: 'Saal 3', film: 'jumanji', uhrzeit: '20:00', tage: TAEGLICH, preis: '12.50' },
  { saal: 'Saal 4', film: 'asterix', uhrzeit: '12:15', tage: WOCHENENDE, preis: '8.50' },
  { saal: 'Saal 4', film: 'angryBirds', uhrzeit: '15:00', tage: TAEGLICH, preis: '8.50' },
  { saal: 'Saal 4', film: 'lieblingsmenschen', uhrzeit: '17:30', tage: TAEGLICH, preis: '10.50' },
  { saal: 'Saal 4', film: 'festlaender', uhrzeit: '20:15', tage: [0, 2, 4, 6], preis: '11.00' },
  { saal: 'Saal 4', film: 'ebenezer', uhrzeit: '20:15', tage: [1, 3, 5], preis: '11.00' },
  {
    art: 'KONZERT',
    saal: 'Saal 1',
    titel: 'Matinee: Klassik zum Frühstück',
    minuten: 90,
    uhrzeit: '11:00',
    tage: [SONNTAG],
    preis: '25.00',
  },
  {
    art: 'SCHULVERANSTALTUNG',
    saal: 'Saal 3',
    film: 'asterix',
    uhrzeit: '10:00',
    tage: [DIENSTAG],
  },
];

/**
 * Verkaufte Plätze in der aktuellen und der kommenden Kinowoche. Schon begonnene Vorstellungen lassen sich nicht mehr
 * verkaufen und bleiben leer. Gekauft wird online, je Kauf höchstens 10 Plätze.
 */
export const VERKAEUFE = [
  // In der kommenden Kinowoche ist diese Vorstellung ausverkauft.
  { woche: 1, saal: 'Saal 1', tag: SAMSTAG, uhrzeit: '20:00', plaetze: 14 * 18 },
  { woche: 1, saal: 'Saal 2', tag: SAMSTAG, uhrzeit: '19:45', plaetze: 90 },
  { woche: 1, saal: 'Saal 3', tag: FREITAG, uhrzeit: '20:00', plaetze: 35 },
  { woche: 1, saal: 'Saal 4', tag: SONNTAG, uhrzeit: '15:00', plaetze: 22 },
  ...TAEGLICH.flatMap((tag) => [
    // Fast voll und ausgebucht, damit die Kasse jede Stufe der Auslastung zeigt.
    { woche: 0, saal: 'Saal 1', tag, uhrzeit: '20:00', plaetze: 200 },
    { woche: 0, saal: 'Saal 4', tag, uhrzeit: '17:30', plaetze: 6 * 10 },
    { woche: 0, saal: 'Saal 2', tag, uhrzeit: '19:45', plaetze: 45 },
    { woche: 0, saal: 'Saal 3', tag, uhrzeit: '17:00', plaetze: 24 },
    { woche: 0, saal: 'Saal 4', tag, uhrzeit: '15:00', plaetze: 12 },
  ]),
];
