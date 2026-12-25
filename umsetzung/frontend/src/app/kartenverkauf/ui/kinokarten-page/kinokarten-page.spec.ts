import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { GemerkteAuftragsnummerPort } from '../../application/gemerkte-auftragsnummer.port';
import { KinokartenKaufenPort } from '../../application/kinokarten-kaufen.port';
import { Kartenstatus, KinokarteAnsicht } from '../../domain/verkauf';
import { KinokartenPage } from './kinokarten-page';

const kinokarte = (nummer: number, status: Kartenstatus): KinokarteAnsicht => ({
  kartennummer: `k-${nummer}`,
  vorstellungId: 'v-1',
  titel: 'Pulp Fiction',
  beginn: '2027-01-08T19:00:00Z',
  sitzplatz: { reihe: '2', nummer },
  status,
});

describe('Seite Kinokarten', () => {
  const port = {
    kinokartenAnzeigen: vi.fn<KinokartenKaufenPort['kinokartenAnzeigen']>(),
    kinokartenZurueckgeben: vi.fn<KinokartenKaufenPort['kinokartenZurueckgeben']>(),
  };

  const gemerkt = {
    lesen: vi.fn<GemerkteAuftragsnummerPort['lesen']>(),
    merken: vi.fn<GemerkteAuftragsnummerPort['merken']>(),
    vergessen: vi.fn<GemerkteAuftragsnummerPort['vergessen']>(),
  };
  const oeffne = (vertriebsweg = 'ONLINE') =>
    Seite.oeffne(
      KinokartenPage,
      [
        { provide: KinokartenKaufenPort, useValue: port },
        { provide: GemerkteAuftragsnummerPort, useValue: gemerkt },
      ],
      { vertriebsweg },
    );

  async function suche(): Promise<Seite> {
    const seite = await oeffne();
    await seite.fuelle('Auftragsnummer', ' a-1 ');
    await seite.klicke('Anzeigen');
    return seite;
  }

  afterEach(() => vi.useRealTimers());
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-08T17:59:59Z') });
    Object.values(gemerkt).forEach((m) => m.mockReset());
    port.kinokartenAnzeigen
      .mockReset()
      .mockResolvedValue([kinokarte(1, 'GUELTIG'), kinokarte(2, 'GUELTIG')]);
    port.kinokartenZurueckgeben.mockReset().mockResolvedValue();
  });

  it('gibt nach Rückfrage eine Kinokarte zurück und lädt neu', async () => {
    const seite = await suche();
    expect(port.kinokartenAnzeigen).toHaveBeenCalledWith('a-1');
    expect(gemerkt.merken).toHaveBeenCalledWith('a-1');
    port.kinokartenAnzeigen.mockResolvedValue([kinokarte(1, 'ZURUECKGEGEBEN')]);
    await seite.klicke('Kinokarte Reihe 2, Platz 1 zurückgeben');
    expect(port.kinokartenZurueckgeben).not.toHaveBeenCalled();
    await seite.klicke('Verbindlich zurückgeben');
    expect(port.kinokartenZurueckgeben).toHaveBeenCalledWith('v-1', {
      auftragsnummer: 'a-1',
      kartennummern: ['k-1'],
      vertriebsweg: 'ONLINE',
    });
    expect(seite.text).toContain('Die Kinokarte ist zurückgegeben.');
    expect(seite.element.querySelector('app-qr-code')).toBeNull();
  });

  it.each([
    ['rueckgabefrist-abgelaufen', 'mehr als 1 Stunde bis zum Beginn'],
    ['barerstattung-nur-an-der-kasse', 'nur an der Kasse erstattet'],
    ['kinokarte-nicht-gueltig', 'ist schon zurückgegeben'],
  ])('%s', async (type, text) => {
    const seite = await suche();
    port.kinokartenZurueckgeben.mockRejectedValue(problem(`kartenverkauf:${type}`));
    await seite.klicke('Alle zurückgeben');
    await seite.klicke('Verbindlich zurückgeben');
    expect(seite.text).toContain(text);
  });

  it('online ist genau 1 Stunde vor Beginn Schluss', async () => {
    vi.setSystemTime(new Date('2027-01-08T18:00:00Z'));
    const seite = await suche();
    expect(seite.text).toContain('Rückgabe nicht mehr möglich');
    expect(() => seite.knopf('Kinokarte Reihe 2, Platz 1 zurückgeben')).toThrow();
    expect(() => seite.knopf('Alle zurückgeben')).toThrow();
  });

  it('die Kasse bietet die Rückgabe auch nach der Frist an', async () => {
    vi.setSystemTime(new Date('2027-01-08T18:00:00Z'));
    const kasse = await oeffne('KASSE');
    await kasse.fuelle('Auftragsnummer', 'a-1');
    await kasse.klicke('Anzeigen');
    expect(kasse.knopf('Kinokarte Reihe 2, Platz 1 zurückgeben')).toBeTruthy();
    expect(kasse.knopf('Alle zurückgeben')).toBeTruthy();
  });

  it('ohne Auftragsnummer steht ein Fehler am Feld', async () => {
    const seite = await oeffne();
    await seite.klicke('Anzeigen');
    expect(seite.fehlerAm('Auftragsnummer')).toBe('Gib die Auftragsnummer ein.');
    expect(seite.fokus).toBe('Auftragsnummer');
    expect(port.kinokartenAnzeigen).not.toHaveBeenCalled();
  });

  it('eine unbekannte Auftragsnummer', async () => {
    port.kinokartenAnzeigen.mockRejectedValue(problem('kartenverkauf:auftrag-unbekannt'));
    expect((await suche()).text).toContain('Zu dieser Auftragsnummer gibt es keine Kinokarten.');
    expect(gemerkt.merken).not.toHaveBeenCalled();
    expect(gemerkt.vergessen).not.toHaveBeenCalled();
  });

  it('zeigt die Kinokarten zur gemerkten Auftragsnummer ohne Eingabe', async () => {
    gemerkt.lesen.mockReturnValue('a-7');
    expect((await oeffne()).text).toContain('Reihe 2, Platz 1');
    expect(port.kinokartenAnzeigen).toHaveBeenCalledExactlyOnceWith('a-7');
  });

  it('vergisst eine gemerkte Auftragsnummer, die es nicht mehr gibt', async () => {
    gemerkt.lesen.mockReturnValue('a-7');
    port.kinokartenAnzeigen.mockRejectedValue(problem('kartenverkauf:auftrag-unbekannt'));
    await oeffne();
    expect(gemerkt.vergessen).toHaveBeenCalledOnce();
  });

  it('an der Kasse wird nichts gemerkt und nichts vorbelegt', async () => {
    gemerkt.lesen.mockReturnValue('a-7');
    const seite = await oeffne('KASSE');
    expect(port.kinokartenAnzeigen).not.toHaveBeenCalled();
    await seite.fuelle('Auftragsnummer', 'a-1');
    await seite.klicke('Anzeigen');
    expect(gemerkt.merken).not.toHaveBeenCalled();
  });
});
