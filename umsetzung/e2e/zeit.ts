/** „08.01.2027“ wird zu „2027-01-08“. */
export function isoTag(tag: string): string {
  return tag.slice(0, 10).split('.').reverse().join('-');
}

/** „08.01.2027 20:00“ in der Ortszeit des Kinos als Zeitpunkt. Alle Szenarien mit Uhrzeit spielen im Winter. */
export function zeitpunkt(text: string): Date {
  const [tag, uhrzeit] = text.split(' ');
  if (!/^(11|12|01|02)$/.test(tag.slice(3, 5))) throw new Error(`${text} liegt nicht im Winter`);
  return new Date(`${isoTag(tag)}T${uhrzeit}:00+01:00`);
}

/** „Freitag, 08.01.2027“ */
export function tagLang(tag: string): string {
  const wochentag = new Intl.DateTimeFormat('de-DE', { weekday: 'long', timeZone: 'UTC' });
  return `${wochentag.format(new Date(isoTag(tag)))}, ${tag.slice(0, 10)}`;
}

/** Donnerstag, mit dem die Kinowoche beginnt, als ISO-Tag. */
export function kinowoche(tag: string): string {
  const datum = new Date(isoTag(tag));
  datum.setUTCDate(datum.getUTCDate() - ((datum.getUTCDay() + 3) % 7));
  return datum.toISOString().slice(0, 10);
}
