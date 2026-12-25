import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { WochenplanErstellenPort } from '../../application/wochenplan-erstellen.port';
import { FilmAuswahl, FilmId } from '../../domain/film';
import { PlanungsAnsicht, PlanungsEintrag } from '../../domain/wochenplan';
import { WochenplanungPage } from './wochenplanung-page';

const film: FilmAuswahl = {
  filmId: 'f-1' as FilmId,
  titel: 'Pulp Fiction',
  laufzeit: 'PT154M',
  altersfreigabe: 'FSK16',
  verleihvorgaben: [],
  werbung: [],
  dauerAlsFilmvorstellung: 'PT164M',
};
const eintrag: PlanungsEintrag = {
  vorstellungId: 'v-1',
  art: 'FILMVORSTELLUNG',
  titel: 'Pulp Fiction',
  werbung: [],
  saalId: 's-1',
  saalName: 'Saal 1',
  beginn: '2027-01-08T19:00:00Z',
  ende: '2027-01-08T22:00:00Z',
  kartenpreis: { betrag: '11.00', waehrung: 'EUR' },
  zusatzvorstellung: false,
};
const entwurf: PlanungsAnsicht = {
  wochenplanId: 'w-1',
  ersterTag: '2027-01-07',
  status: 'ENTWURF',
  offenerErsatz: 0,
  eintraege: [eintrag],
};
const zeile = 'Pulp Fiction am Freitag, 08.01.2027 um 20:00 Uhr in Saal 1';

describe('Seite Wochenplanung', () => {
  const port = {
    wochenplanungAnzeigen: vi.fn<WochenplanErstellenPort['wochenplanungAnzeigen']>(),
    filmeZurPlanungAnzeigen: vi.fn<WochenplanErstellenPort['filmeZurPlanungAnzeigen']>(),
    saeleZurPlanungAnzeigen: vi.fn<WochenplanErstellenPort['saeleZurPlanungAnzeigen']>(),
    wochenplanAnlegen: vi.fn<WochenplanErstellenPort['wochenplanAnlegen']>(),
    vorstellungPlanen: vi.fn<WochenplanErstellenPort['vorstellungPlanen']>(),
    zusatzvorstellungPlanen: vi.fn<WochenplanErstellenPort['zusatzvorstellungPlanen']>(),
    vorstellungEntfernen: vi.fn<WochenplanErstellenPort['vorstellungEntfernen']>(),
    vorstellungAbsetzen: vi.fn<WochenplanErstellenPort['vorstellungAbsetzen']>(),
    wochenplanFreigeben: vi.fn<WochenplanErstellenPort['wochenplanFreigeben']>(),
  };
  const oeffne = () =>
    Seite.oeffne(
      WochenplanungPage,
      [{ provide: WochenplanErstellenPort, useValue: port }],
      {},
      '/seite/1?tag=2027-01-09',
    );

  afterEach(() => vi.useRealTimers());
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-05T12:00:00Z') });
    Object.values(port).forEach((m) => m.mockReset());
    port.wochenplanungAnzeigen.mockResolvedValue(entwurf);
    port.vorstellungPlanen.mockResolvedValue('v-1');
    port.zusatzvorstellungPlanen.mockResolvedValue('v-2');
    port.filmeZurPlanungAnzeigen.mockResolvedValue([film]);
    port.saeleZurPlanungAnzeigen.mockResolvedValue([
      { saalId: 's-1', name: 'Saal 1', platzanzahl: 200 },
    ]);
  });

  it('ohne Wochenplan lässt er sich für die Kinowoche anlegen', async () => {
    port.wochenplanungAnzeigen.mockRejectedValueOnce(problem('programm:wochenplan-unbekannt'));
    const seite = await oeffne();
    expect(seite.text).toContain('07.01.2027 bis 13.01.2027');
    await seite.klicke('Wochenplan anlegen');
    expect(port.wochenplanAnlegen).toHaveBeenCalledWith('2027-01-07');
    expect(seite.text).toContain('Der Wochenplan ist angelegt.');
  });

  it('blättert zur nächsten Kinowoche', async () => {
    const seite = await oeffne();
    await seite.klicke('Nächste Kinowoche');
    expect(port.wochenplanungAnzeigen).toHaveBeenLastCalledWith('2027-01-14');
  });

  it('beim Blättern gilt der bisherige Wochenplan sofort nicht mehr', async () => {
    const seite = await oeffne();
    port.wochenplanungAnzeigen.mockReturnValueOnce(new Promise(() => undefined));
    await seite.klicke('Nächste Kinowoche');
    expect(seite.text).toContain('Wochenplan wird geladen');
    expect(() => seite.knopf('Wochenplan freigeben')).toThrow();
    expect(() => seite.knopf(`${zeile} entfernen`)).toThrow();
  });

  it.each([
    ['gelingt', () => Promise.resolve()],
    ['scheitert', () => Promise.reject(problem('programm:wochenplan-leer'))],
  ])('blättert man während einer Änderung und sie %s, bleibt sie ohne Meldung', async (_, ende) => {
    const seite = await oeffne();
    let beende: () => void = () => undefined;
    port.wochenplanFreigeben.mockReturnValueOnce(
      new Promise<void>((fertig) => (beende = () => fertig(ende()))),
    );
    await seite.klicke('Wochenplan freigeben');
    await seite.klicke('Verbindlich freigeben');
    expect(seite.element.querySelectorAll('dialog[open]')).toHaveLength(1);

    port.wochenplanungAnzeigen.mockResolvedValue({
      ...entwurf,
      wochenplanId: 'w-2',
      ersterTag: '2027-01-14',
      eintraege: [],
    });
    await seite.klicke('Nächste Kinowoche');
    expect(seite.element.querySelectorAll('dialog[open]')).toHaveLength(0);
    beende();
    await seite.ruhe();
    expect(seite.text).not.toContain('ist freigegeben');
    expect(seite.text).not.toContain('ist leer');
    expect(port.wochenplanungAnzeigen).toHaveBeenCalledTimes(2);
  });

  it('meldet im Dialog, wenn Filme oder Säle nicht geladen werden konnten', async () => {
    const seite = await oeffne();
    port.filmeZurPlanungAnzeigen.mockRejectedValueOnce(new Error('kein Netz'));
    port.saeleZurPlanungAnzeigen.mockRejectedValueOnce(new Error('kein Netz'));
    await seite.klicke('Vorstellung planen');
    expect(seite.text).toContain('Filme oder Säle konnten nicht geladen werden.');
    expect(seite.text).not.toContain('Noch kein Film angelegt.');

    await seite.klicke('Erneut versuchen');
    expect(seite.text).not.toContain('Filme oder Säle konnten nicht geladen werden.');
    expect(seite.text).toContain('Saal 1 (200 Plätze)');
  });

  it('plant eine Filmvorstellung in der Ortszeit des Kinos', async () => {
    const seite = await oeffne();
    await seite.klicke('Vorstellung planen');
    await seite.fuelle('Tag', '');
    await seite.klicke('Planen');
    expect(seite.fehlerAm('Film')).toBe('Eine Filmvorstellung braucht einen Film.');
    expect(seite.fehlerAm('Tag')).toBe('Wähle einen Tag.');
    expect(seite.fehlerAm('Uhrzeit')).toBeUndefined();
    expect(seite.fehlerAm('Saal')).toBe('Wähle einen Saal.');
    expect(seite.fehlerAm('Kartenpreis in Euro')).toBe('Gib den Kartenpreis an.');
    expect(seite.fokus).toBe('Film');
    await seite.fuelle('Tag', '2027-01-08');
    await seite.fuelle('Saal', 's-1');
    await seite.fuelle('Kartenpreis in Euro', '11,00');
    expect(port.vorstellungPlanen).not.toHaveBeenCalled();

    await seite.fuelle('Film', 'f-1');
    port.vorstellungPlanen.mockRejectedValueOnce(problem('programm:saal-belegt'));
    await seite.klicke('Planen');
    expect(seite.fehlerAm('Saal')).toContain('Der Saal ist zu dieser Zeit belegt.');
    expect(seite.fokus).toBe('Saal');
    port.vorstellungPlanen.mockRejectedValueOnce(problem('programm:kartenpreis-unzulaessig'));
    await seite.klicke('Planen');
    expect(seite.fehlerAm('Saal')).toBeUndefined();
    expect(seite.text).toContain('Geschlossene Veranstaltungen haben keinen Kartenpreis.');
    await seite.klicke('Planen');
    expect(port.vorstellungPlanen).toHaveBeenLastCalledWith('w-1', {
      art: 'FILMVORSTELLUNG',
      saalId: 's-1',
      beginn: '2027-01-08T19:00:00.000Z',
      filmId: 'f-1',
      kartenpreis: { betrag: '11.00', waehrung: 'EUR' },
    });
    expect(seite.text).toContain('Die Vorstellung ist geplant.');
    expect(seite.hervorgehoben).toEqual(['Pulp Fiction']);
  });

  it('eine Firmenveranstaltung hat Titel und Dauer, aber keinen Kartenpreis', async () => {
    const seite = await oeffne();
    await seite.klicke('Vorstellung planen');
    await seite.fuelle('Art', 'FIRMENVERANSTALTUNG');
    expect(seite.text).not.toContain('Kartenpreis in Euro');
    await seite.fuelle('Saal', 's-1');
    await seite.klicke('Planen');
    expect(seite.fehlerAm('Eigener Titel')).toBe('Gib einen Titel an oder wähle einen Film.');
    expect(seite.fehlerAm('Dauer in Minuten')).toBe('Gib die Dauer in ganzen Minuten an.');
    await seite.fuelle('Eigener Titel', 'Sommerfest');
    await seite.fuelle('Dauer in Minuten', '90');
    await seite.fuelle('Saal', 's-1');
    await seite.klicke('Planen');
    expect(port.vorstellungPlanen.mock.lastCall?.[1]).toEqual({
      art: 'FIRMENVERANSTALTUNG',
      saalId: 's-1',
      beginn: '2027-01-07T19:00:00.000Z',
      titel: 'Sommerfest',
      dauer: 'PT90M',
    });
  });

  it('entfernt im Entwurf und gibt nach einer Rückfrage frei', async () => {
    const seite = await oeffne();
    port.vorstellungEntfernen.mockRejectedValueOnce(new Error('kein Netz'));
    await seite.klicke(`${zeile} entfernen`);
    expect(seite.text).toContain('Das hat nicht geklappt. Versuche es noch einmal.');
    await seite.klicke(`${zeile} entfernen`);
    expect(port.vorstellungEntfernen).toHaveBeenCalledWith('w-1', 'v-1');

    port.wochenplanFreigeben.mockRejectedValueOnce(problem('programm:wochenplan-leer'));
    await seite.klicke('Wochenplan freigeben');
    expect(port.wochenplanFreigeben).not.toHaveBeenCalled();
    await seite.klicke('Verbindlich freigeben');
    expect(seite.text).toContain('Der Wochenplan ist leer.');
    await seite.klicke('Verbindlich freigeben');
    expect(seite.text).toContain('Der Wochenplan ist freigegeben.');
  });

  it('freigegeben: absetzen, Ersatz planen, nichts entfernen', async () => {
    port.wochenplanungAnzeigen.mockResolvedValue({
      ...entwurf,
      status: 'FREIGEGEBEN',
      offenerErsatz: 1,
      eintraege: [eintrag, { ...eintrag, vorstellungId: 'v-2', absetzungsgrund: 'SAALUMBAU' }],
    });
    const seite = await oeffne();
    expect(seite.text).toContain('Abgesetzt wegen Saalumbaus');
    expect(seite.text).toContain('Noch 1 Zusatzvorstellung als Ersatz');
    expect(() => seite.knopf(`${zeile} entfernen`)).toThrow();

    await seite.klicke(`${zeile} absetzen`);
    await seite.klicke('Verbindlich absetzen');
    expect(port.vorstellungAbsetzen).toHaveBeenCalledWith('w-1', 'v-1');
    expect(seite.hervorgehoben).toHaveLength(1);

    await seite.klicke('Zusatzvorstellung planen');
    await seite.fuelle('Film', 'f-1');
    await seite.fuelle('Saal', 's-1');
    await seite.fuelle('Kartenpreis in Euro', '11');
    await seite.klicke('Planen');
    expect(port.zusatzvorstellungPlanen).toHaveBeenCalledOnce();
    expect(port.vorstellungPlanen).not.toHaveBeenCalled();
  });

  it('nach dem Beginn lässt sich nichts mehr absetzen', async () => {
    vi.setSystemTime(new Date(eintrag.beginn));
    port.wochenplanungAnzeigen.mockResolvedValue({ ...entwurf, status: 'FREIGEGEBEN' });
    const seite = await oeffne();
    expect(seite.text).toContain('Hat begonnen');
    expect(() => seite.knopf(`${zeile} absetzen`)).toThrow();
    expect(seite.text).not.toContain('als Ersatz nach einem Saalumbau');
  });
});
