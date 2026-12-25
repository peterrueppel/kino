import {
  formatiereTagLang,
  formatiereZeitraum,
  kinowocheVon,
  plusTage,
  tagVon,
  uhrzeitVon,
  zeitpunkt,
} from './zeit';

describe('Zeit in der Ortszeit des Kinos', () => {
  it.each([
    ['2027-01-08', '20:00', '2027-01-08T19:00:00.000Z'],
    ['2027-07-08', '20:00', '2027-07-08T18:00:00.000Z'],
    ['2027-03-28', '03:00', '2027-03-28T01:00:00.000Z'],
    ['2027-03-28', '01:30', '2027-03-28T00:30:00.000Z'],
    ['2027-01-14', '00:00', '2027-01-13T23:00:00.000Z'],
  ])('%s %s ist %s und zurück', (tag, uhrzeit, erwartet) => {
    expect(zeitpunkt(tag, uhrzeit)).toBe(erwartet);
    expect(tagVon(erwartet)).toBe(tag);
    expect(uhrzeitVon(erwartet)).toBe(uhrzeit);
  });

  it.each([
    ['2027-01-07', '2027-01-07'],
    ['2027-01-13', '2027-01-07'],
    ['2027-01-06', '2026-12-31'],
  ])('%s gehört zur Kinowoche ab %s', (tag, erwartet) => expect(kinowocheVon(tag)).toBe(erwartet));

  it('rechnet und formatiert Tage', () => {
    expect(plusTage('2027-02-28', 1)).toBe('2027-03-01');
    expect(formatiereTagLang('2027-01-08')).toBe('Freitag, 08.01.2027');
    expect(formatiereZeitraum('2027-01-07', '2027-01-13')).toBe('07.01. bis 13.01.2027');
    expect(formatiereZeitraum('2026-12-31', '2027-01-06')).toBe('31.12.2026 bis 06.01.2027');
  });
});
