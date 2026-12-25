/**
 * Lädt den Testdatenstand aus programm.mjs über die API in ein laufendes, leeres Backend:
 *   npm run testdaten                              # http://localhost:8080
 *   npm run testdaten -- http://localhost:18080
 *
 * Das Programm liegt immer in der aktuellen und den beiden folgenden Kinowochen. Die ersten zwei sind freigegeben,
 * die dritte ist ein Entwurf. Angemeldet wird mit den festen Benutzern des Profils lokal (application-lokal.yaml).
 */
import { FILME, SAELE, SPIELPLAN, VERKAEUFE } from './programm.mjs';

const backend = process.argv[2] ?? 'http://localhost:8080';
const JE_KAUF = 10;
const TAG_MS = 86_400_000;

const ortszeit = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin',
  dateStyle: 'short',
  timeStyle: 'short',
});

const plusTage = (tag, tage) =>
  new Date(Date.parse(tag) + tage * TAG_MS).toISOString().slice(0, 10);

/** Donnerstag, mit dem die Kinowoche beginnt. */
function kinowocheVon(tag) {
  return plusTage(tag, -((new Date(tag).getUTCDay() + 3) % 7));
}

/** Zeitpunkt zu Tag und Uhrzeit in der Ortszeit des Kinos. */
function zeitpunkt(tag, uhrzeit) {
  const alsUtc = Date.parse(`${tag}T${uhrzeit}:00Z`);
  const versatz = Date.parse(`${ortszeit.format(alsUtc).replace(' ', 'T')}:00Z`) - alsUtc;
  return new Date(alsUtc - versatz);
}

/** Cookies je Benutzer, darunter die Sitzung und das Token, das jeder POST im Header mitschickt. */
const cookies = { kinomanager: new Map(), kinoadmin: new Map() };
const benutzerFuer = (pfad) =>
  pfad.startsWith('/api/saalverwaltung/') ? 'kinoadmin' : 'kinomanager';

async function rufe(pfad, optionen = {}, benutzer = benutzerFuer(pfad)) {
  const eigene = cookies[benutzer];
  const headers = {
    ...optionen.headers,
    Cookie: [...eigene].map(([name, wert]) => `${name}=${wert}`).join('; '),
    'X-XSRF-TOKEN': eigene.get('XSRF-TOKEN') ?? '',
  };
  const antwort = await fetch(backend + pfad, { ...optionen, headers });
  for (const cookie of antwort.headers.getSetCookie()) {
    const [, name, wert] = /^([^=]+)=([^;]*)/.exec(cookie);
    eigene.set(name, wert);
  }
  const text = await antwort.text();
  if (!antwort.ok) throw new Error(`${pfad}: ${antwort.status} ${text}`);
  return text ? JSON.parse(text) : undefined;
}
const hole = (pfad) => rufe(pfad);
const sende = (pfad, daten = {}) =>
  rufe(pfad, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(daten),
  });

async function meldeAn() {
  for (const benutzername of Object.keys(cookies)) {
    await rufe('/api/anmeldung', {}, benutzername);
    const body = new URLSearchParams({ benutzername, passwort: 'kino-test' });
    await rufe('/api/anmeldung', { method: 'POST', body }, benutzername);
  }
}

async function pruefeLeer() {
  const [filme, saele] = await Promise.all([
    hole('/api/programm/filme-zur-planung-anzeigen'),
    hole('/api/saalverwaltung/saele-anzeigen'),
  ]);
  if (filme.length > 0 || saele.length > 0) {
    throw new Error('Das Backend enthält schon Daten. Zum Neuanfang beenden, umsetzung/backend/daten/ löschen und neu starten.');
  }
}

async function legeSaeleAn(gueltigAb) {
  const ids = {};
  for (const [name, { reihen, plaetze }] of Object.entries(SAELE)) {
    const saalplan = {
      reihen: Array.from({ length: reihen }, (_, i) => ({
        bezeichnung: String(i + 1),
        anzahlPlaetze: plaetze,
      })),
    };
    ids[name] = (await sende('/api/saalverwaltung/saal', { name, saalplan, gueltigAb })).id;
  }
  return ids;
}

async function legeFilmeAn() {
  const ids = {};
  for (const [name, film] of Object.entries(FILME)) {
    const { titel, minuten, altersfreigabe, werbung, verleihvorgaben = [], filmplakat } = film;
    const angaben = { titel, laufzeit: `PT${minuten}M`, altersfreigabe };
    const { id } = await sende('/api/programm/film', angaben);
    const pfad = `/api/programm/film/${id}`;
    await sende(`${pfad}/werbung-zuordnen`, { werbung });
    await sende(`${pfad}/filmplakat-zuordnen`, { filmplakat: { adresse: filmplakat } });
    for (const vorgabe of verleihvorgaben) {
      await sende(`${pfad}/verleihvorgabe-erfassen`, { vorgabe });
    }
    ids[name] = id;
  }
  return ids;
}

/** Liefert die VorstellungIds je Saal, Tag und Uhrzeit. */
async function planeWoche(ersterTag, saele, filme) {
  const { id } = await sende('/api/programm/wochenplan', { ersterTag });
  const vorstellungen = new Map();
  for (const eintrag of SPIELPLAN) {
    const { art = 'FILMVORSTELLUNG', saal, film, titel, minuten, uhrzeit, tage, preis } = eintrag;
    for (const tag of tage) {
      const { result } = await sende(`/api/programm/wochenplan/${id}/vorstellung-planen`, {
        art,
        saalId: saele[saal],
        beginn: zeitpunkt(plusTage(ersterTag, tag), uhrzeit).toISOString(),
        filmId: film && filme[film],
        titel,
        dauer: minuten && `PT${minuten}M`,
        kartenpreis: preis && { betrag: preis, waehrung: 'EUR' },
      });
      vorstellungen.set(`${saal} ${tag} ${uhrzeit}`, result);
    }
  }
  return { id, vorstellungen };
}

async function verkaufe(vorstellungId, anzahl) {
  const pfad = `/api/kartenverkauf/vorstellung/${vorstellungId}`;
  const { plaetze } = await hole(`${pfad}/belegungsplan-anzeigen`);
  // Von hinten nach vorne, so wie das System Plätze vorschlägt.
  const sitzplaetze = plaetze
    .map((platz) => platz.sitzplatz)
    .sort((a, b) => Number(b.reihe) - Number(a.reihe) || a.nummer - b.nummer)
    .slice(0, anzahl);
  for (let i = 0; i < sitzplaetze.length; i += JE_KAUF) {
    const { result: { reservierungId } } = await sende(`${pfad}/sitzplaetze-reservieren`, {
      sitzplaetze: sitzplaetze.slice(i, i + JE_KAUF),
    });
    await sende(`${pfad}/kauf-abschliessen`, {
      reservierungId,
      vertriebsweg: 'ONLINE',
      zahlungsart: 'UNBAR',
      email: { adresse: 'besuch@example.org' },
    });
  }
}

async function lade() {
  await meldeAn();
  await pruefeLeer();
  const woche = kinowocheVon(ortszeit.format(Date.now()).slice(0, 10));
  const saele = await legeSaeleAn(plusTage(woche, -28));
  const filme = await legeFilmeAn();

  const plaene = [];
  for (const versatz of [0, 7, 14]) {
    plaene.push(await planeWoche(plusTage(woche, versatz), saele, filme));
  }
  for (const { id } of plaene.slice(0, 2)) {
    await sende(`/api/programm/wochenplan/${id}/wochenplan-freigeben`);
  }

  let verkauft = 0;
  for (const { woche: nr, saal, tag, uhrzeit, plaetze } of VERKAEUFE) {
    if (zeitpunkt(plusTage(woche, nr * 7 + tag), uhrzeit).getTime() <= Date.now()) continue;
    await verkaufe(plaene[nr].vorstellungen.get(`${saal} ${tag} ${uhrzeit}`), plaetze);
    verkauft += plaetze;
  }

  const anzahl = plaene.reduce((summe, plan) => summe + plan.vorstellungen.size, 0);
  console.log(
    `Testdaten geladen: ${Object.keys(FILME).length} Filme, ${Object.keys(SAELE).length} Säle, ` +
      `${anzahl} Vorstellungen in 3 Kinowochen ab ${woche}, ${verkauft} verkaufte Kinokarten.`,
  );
}

lade().catch((fehler) => {
  const ursache =
    fehler.cause?.code === 'ECONNREFUSED' ? `Unter ${backend} läuft kein Backend.` : '';
  console.error(`Testdaten nicht geladen. ${ursache || fehler.message}`);
  process.exitCode = 1;
});
