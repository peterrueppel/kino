import { problem } from '../../../testing/problem';
import { Seite } from '../../../testing/seite';
import { AuswertenPort } from '../application/auswerten.port';
import { WocheAbrechnenPort } from '../application/woche-abrechnen.port';
import { AuslastungPage } from './auslastung-page/auslastung-page';
import { WochenabrechnungPage } from './wochenabrechnung-page/wochenabrechnung-page';

describe('Seite Auslastung', () => {
  const auslastungAnzeigen = vi.fn<AuswertenPort['auslastungAnzeigen']>();
  const providers = [{ provide: AuswertenPort, useValue: { auslastungAnzeigen } }];

  it('zeigt Zahlen je Vorstellung für den gewählten Zeitraum', async () => {
    auslastungAnzeigen.mockResolvedValueOnce([]).mockResolvedValueOnce([
      {
        vorstellungId: 'v-1',
        titel: 'Pulp Fiction',
        beginn: '2027-01-08T19:00:00Z',
        platzanzahl: 15,
        verkaufteKinokarten: 2,
        einnahmen: { betrag: '22.00', waehrung: 'EUR' },
        auslastungProzent: '13.3',
        abgesetzt: false,
      },
      {
        vorstellungId: 'v-2',
        titel: 'Heat',
        beginn: '2027-01-09T19:00:00Z',
        platzanzahl: 15,
        verkaufteKinokarten: 0,
        einnahmen: { betrag: '0.00', waehrung: 'EUR' },
        auslastungProzent: '0.0',
        abgesetzt: true,
      },
    ]);
    const seite = await Seite.oeffne(AuslastungPage, providers);
    expect(seite.text).toContain('In diesem Zeitraum gibt es keine Vorstellungen.');
    await seite.fuelle('Von', '2027-01-07');
    await seite.fuelle('Bis', '2027-01-13');
    await seite.klicke('Anzeigen');
    expect(auslastungAnzeigen).toHaveBeenLastCalledWith('2027-01-07', '2027-01-13');
    expect(seite.text).toMatch(/Pulp Fiction 08\.01\.2027, 20:00 ?2 ?15 ?13,3 % ?22,00 €/);
    expect(seite.text).toContain('Heat Abgesetzt');
    expect(seite.text).not.toContain('Pulp Fiction Abgesetzt');
  });

  it('ungültiger Zeitraum', async () => {
    auslastungAnzeigen.mockRejectedValueOnce(problem('validation', 400));
    const seite = await Seite.oeffne(AuslastungPage, providers);
    expect(seite.fehlerAm('Bis')).toContain('Das Ende darf nicht vor dem Beginn liegen.');
    auslastungAnzeigen.mockClear();
    await seite.fuelle('Von', '');
    await seite.klicke('Anzeigen');
    expect(seite.fehlerAm('Von')).toBe('Wähle einen Tag.');
    expect(seite.fokus).toBe('Von');
    expect(auslastungAnzeigen).not.toHaveBeenCalled();
  });

  it('ohne Tag verschwinden die Zahlen des vorigen Zeitraums', async () => {
    auslastungAnzeigen.mockResolvedValueOnce([]);
    const seite = await Seite.oeffne(AuslastungPage, providers);
    expect(seite.text).toContain('In diesem Zeitraum gibt es keine Vorstellungen.');
    await seite.fuelle('Bis', '');
    await seite.klicke('Anzeigen');
    expect(seite.text).not.toContain('In diesem Zeitraum');
  });

  it('lädt nach einem technischen Fehler erneut', async () => {
    auslastungAnzeigen.mockRejectedValueOnce(new Error('Netz weg')).mockResolvedValueOnce([]);
    const seite = await Seite.oeffne(AuslastungPage, providers);
    expect(seite.text).toContain('Die Auslastung konnte nicht geladen werden.');
    await seite.klicke('Erneut versuchen');
    expect(seite.text).toContain('In diesem Zeitraum gibt es keine Vorstellungen.');
  });
});

describe('Seite Wochenabrechnung', () => {
  const wochenabrechnungErstellen = vi.fn<WocheAbrechnenPort['wochenabrechnungErstellen']>();
  const providers = [{ provide: WocheAbrechnenPort, useValue: { wochenabrechnungErstellen } }];

  async function rechneAb(): Promise<Seite> {
    const seite = await Seite.oeffne(WochenabrechnungPage, providers);
    await seite.fuelle('Erster Tag der Kinowoche', '2027-01-07');
    await seite.klicke('Abrechnen');
    expect(wochenabrechnungErstellen).not.toHaveBeenCalled();
    expect(seite.text).toContain('Die Kinowoche vom 07.01. bis 13.01.2027 wird abgerechnet.');
    expect(seite.text).toContain('Spätere Rückgaben aus schon abgerechneten Kinowochen');
    await seite.klicke('Verbindlich abrechnen');
    return seite;
  }

  afterEach(() => vi.useRealTimers());
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-14T08:00:00Z') });
    wochenabrechnungErstellen.mockReset().mockResolvedValue('w-1');
  });

  it('rechnet nach einer Rückfrage ab', async () => {
    const seite = await rechneAb();
    expect(wochenabrechnungErstellen).toHaveBeenCalledWith('2027-01-07');
    expect(seite.text).toContain('Die Kinowoche ab 07.01.2027 ist abgerechnet.');
  });

  it.each([
    ['kinowoche-beginnt-nicht-am-donnerstag', 'Eine Kinowoche beginnt am Donnerstag.'],
    ['kinowoche-nicht-beendet', 'Diese Kinowoche ist noch nicht zu Ende.'],
    ['kinowoche-bereits-abgerechnet', 'Diese Kinowoche ist schon abgerechnet.'],
  ])('%s', async (type, text) => {
    wochenabrechnungErstellen.mockRejectedValue(problem(`abrechnung:${type}`));
    const seite = await rechneAb();
    expect(seite.fehlerAm('Erster Tag der Kinowoche')).toContain(text);
    expect(seite.fokus).toBe('Erster Tag der Kinowoche');
  });

  it.each([
    ['', 'Wähle den ersten Tag der Kinowoche.'],
    ['2027-01-06', 'Eine Kinowoche beginnt am Donnerstag.'],
    ['2027-01-14', 'Diese Kinowoche ist noch nicht zu Ende.'],
  ])('ohne Rückfrage abgelehnt: „%s“', async (tag, text) => {
    const seite = await Seite.oeffne(WochenabrechnungPage, providers);
    await seite.fuelle('Erster Tag der Kinowoche', tag);
    await seite.klicke('Abrechnen');
    expect(seite.fehlerAm('Erster Tag der Kinowoche')).toContain(text);
    expect(seite.fokus).toBe('Erster Tag der Kinowoche');
    expect(seite.element.querySelector('dialog[open]')).toBeNull();
  });

  it('behauptet nach einem Netzfehler nicht, es sei nichts abgerechnet', async () => {
    wochenabrechnungErstellen.mockRejectedValue(new Error('Netz weg'));
    const seite = await rechneAb();
    expect(seite.text).toContain('Es ist unklar, ob die Kinowoche abgerechnet wurde.');
  });
});
