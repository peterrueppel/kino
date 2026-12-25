/** Kalendertag nach ISO-8601, z. B. 2027-01-08. */
export type Tag = string;
/** Zeitpunkt in UTC nach ISO-8601, z. B. 2027-01-08T19:00:00Z. */
export type Zeitpunkt = string;

const TAG_MS = 86_400_000;
const DONNERSTAG = 4;

/** Ortszeit des Kinos, unabhängig davon, wo der Browser steht. */
const ORTSZEIT = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin',
  dateStyle: 'short',
  timeStyle: 'short',
});
const TAG_LANG = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'UTC',
  weekday: 'long',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export function tagVon(zeitpunkt: Zeitpunkt | Date): Tag {
  return ORTSZEIT.format(new Date(zeitpunkt)).slice(0, 10);
}

/** 20:00 */
export function uhrzeitVon(zeitpunkt: Zeitpunkt | Date): string {
  return ORTSZEIT.format(new Date(zeitpunkt)).slice(11, 16);
}

export function heute(): Tag {
  return tagVon(new Date());
}

/** Nur für die Anzeige, nach der Uhr des Browsers. Die Regeln prüft das Backend. */
export function hatBegonnen(beginn: Zeitpunkt, jetzt = Date.now()): boolean {
  return Date.parse(beginn) <= jetzt;
}

/** Zeitpunkt zu Tag und Uhrzeit in der Ortszeit des Kinos. */
export function zeitpunkt(tag: Tag, uhrzeit: string): Zeitpunkt {
  const alsUtc = Date.parse(`${tag}T${uhrzeit}:00Z`);
  const versatz = (ms: number) =>
    Date.parse(ORTSZEIT.format(new Date(ms)).replace(' ', 'T') + ':00Z') - ms;
  const erste = alsUtc - versatz(alsUtc);
  return new Date(alsUtc - versatz(erste)).toISOString();
}

export function plusTage(tag: Tag, tage: number): Tag {
  return new Date(Date.parse(tag) + tage * TAG_MS).toISOString().slice(0, 10);
}

/** Erster Tag (Donnerstag) der Kinowoche, zu der der Tag gehört. */
export function kinowocheVon(tag: Tag): Tag {
  return plusTage(tag, -((new Date(tag).getUTCDay() - DONNERSTAG + 7) % 7));
}

/** 08.01.2027 */
export function formatiereTag(tag: Tag): string {
  return tag.split('-').reverse().join('.');
}

/** 07.01. bis 13.01.2027, über den Jahreswechsel 31.12.2026 bis 06.01.2027 */
export function formatiereZeitraum(von: Tag, bis: Tag): string {
  const beginn = formatiereTag(von);
  const gleichesJahr = von.slice(0, 4) === bis.slice(0, 4);
  return `${gleichesJahr ? beginn.slice(0, 6) : beginn} bis ${formatiereTag(bis)}`;
}

/** Freitag, 08.01.2027 */
export function formatiereTagLang(tag: Tag): string {
  return TAG_LANG.format(new Date(tag));
}
