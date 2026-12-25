import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { GemerkteAuftragsnummerPort } from '../../application/gemerkte-auftragsnummer.port';
import { KinokartenKaufenPort } from '../../application/kinokarten-kaufen.port';
import { VorstellungZumVerkauf } from '../../domain/verkauf';
import { KassePage } from './kasse-page';

const LEER = 'An diesem Tag gibt es keine Vorstellungen';

describe('Seite Kasse', () => {
  const anzeigen = vi.fn<KinokartenKaufenPort['vorstellungenZumVerkaufAnzeigen']>();
  const oeffne = (adresse?: string) =>
    Seite.oeffne(
      KassePage,
      [
        { provide: GemerkteAuftragsnummerPort, useValue: {} },
        {
          provide: KinokartenKaufenPort,
          useValue: { vorstellungenZumVerkaufAnzeigen: anzeigen },
        },
      ],
      {},
      adresse,
    );
  const vorstellung = (angaben: Partial<VorstellungZumVerkauf> = {}): VorstellungZumVerkauf => ({
    vorstellungId: 'v-1',
    titel: 'Pulp Fiction',
    beginn: '2027-01-08T19:00:00Z',
    saalName: 'Saal 1',
    altersfreigabe: 'FSK16',
    kartenpreis: { betrag: '11.00', waehrung: 'EUR' },
    buchbar: true,
    auslastungProzent: 12,
    ...angaben,
  });
  const verkaufen = (seite: Seite) =>
    Array.from(seite.element.querySelectorAll('td a')).map((a) => a.getAttribute('href'));

  beforeEach(() => {
    // Kurz nach Mitternacht in der Ortszeit des Kinos, in UTC noch der Vortag.
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-07T23:30:00Z') });
    anzeigen.mockReset().mockResolvedValue([vorstellung()]);
  });
  afterEach(() => vi.useRealTimers());

  it('zeigt zuerst die Vorstellungen von heute', async () => {
    const seite = await oeffne();
    expect(anzeigen.mock.calls).toEqual([['2027-01-08']]);
    expect(seite.text).toContain('Heute, Freitag, 08.01.2027');
    expect(seite.text).toMatch(/Pulp Fiction20:00 ?Verkaufen ?12 % ?Saal 1FSK 1611,00 €/);
    expect(verkaufen(seite)).toEqual(['/kartenverkauf/kasse/vorstellung/v-1']);
  });

  it('blättert tageweise vor, zurück und zu heute', async () => {
    const seite = await oeffne();
    await seite.klicke('Heute');
    expect(anzeigen).toHaveBeenCalledTimes(1);
    await seite.klicke('Nächster Tag');
    expect(seite.text).toContain('Samstag, 09.01.2027');
    expect(seite.text).not.toContain('Heute, ');
    await seite.klicke('Heute');
    await seite.klicke('Voriger Tag');
    expect(seite.text).toContain('Donnerstag, 07.01.2027');
    expect(anzeigen.mock.calls.flat()).toEqual([
      '2027-01-08',
      '2027-01-09',
      '2027-01-08',
      '2027-01-07',
    ]);
  });

  it('zeigt beim Blättern sofort nicht mehr die Vorstellungen des vorigen Tages', async () => {
    const seite = await oeffne();
    anzeigen.mockReturnValue(new Promise(() => undefined));
    await seite.klicke('Nächster Tag');
    expect(seite.text).toContain('Vorstellungen werden geladen');
    expect(verkaufen(seite)).toEqual([]);
    expect(seite.text).not.toContain(LEER);
  });

  it('verkauft nichts für begonnene und ausgebuchte Vorstellungen', async () => {
    anzeigen.mockResolvedValue([
      vorstellung({ vorstellungId: 'v-1', buchbar: false, auslastungProzent: 100 }),
      vorstellung({ vorstellungId: 'v-2', auslastungProzent: 100 }),
      vorstellung({ vorstellungId: 'v-3', auslastungProzent: 99, altersfreigabe: undefined }),
    ]);
    const seite = await oeffne('/seite/1?tag=2027-01-08');
    expect(seite.text).toMatch(/20:00 ?Hat begonnen.*20:00 ?Ausgebucht.*20:00 ?Verkaufen/);
    expect(verkaufen(seite)).toEqual(['/kartenverkauf/kasse/vorstellung/v-3']);
  });

  it.each([
    [0, 'unverkauft'],
    [1, 'frei'],
    [74, 'frei'],
    [75, 'voll'],
    [99, 'voll'],
    [100, 'ausgebucht'],
  ])('%i Prozent sind „%s“', async (auslastungProzent, stufe) => {
    anzeigen.mockResolvedValue([vorstellung({ auslastungProzent })]);
    const balken = (await oeffne()).element.querySelector('.balken');
    expect(balken?.className).toBe(`balken ${stufe}`);
  });

  it('meldet einen leeren Tag und einen Ladefehler', async () => {
    anzeigen.mockResolvedValue([]);
    const seite = await oeffne();
    expect(seite.text).toContain(LEER);

    anzeigen.mockRejectedValueOnce(problem('technisch'));
    await seite.klicke('Nächster Tag');
    expect(seite.text).toContain('Die Vorstellungen konnten nicht geladen werden.');
    expect(seite.text).not.toContain(LEER);
    await seite.klicke('Erneut versuchen');
    expect(seite.text).toContain(LEER);
  });
});
