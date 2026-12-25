import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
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

  async function suche(): Promise<Seite> {
    const providers = [{ provide: KinokartenKaufenPort, useValue: port }];
    const seite = await Seite.oeffne(KinokartenPage, providers, { vertriebsweg: 'ONLINE' });
    await seite.fuelle('Auftragsnummer', ' a-1 ');
    await seite.klicke('Anzeigen');
    return seite;
  }

  beforeEach(() => {
    port.kinokartenAnzeigen
      .mockReset()
      .mockResolvedValue([kinokarte(1, 'GUELTIG'), kinokarte(2, 'GUELTIG')]);
    port.kinokartenZurueckgeben.mockReset().mockResolvedValue();
  });

  it('gibt nach Rückfrage eine Kinokarte zurück und lädt neu', async () => {
    const seite = await suche();
    expect(port.kinokartenAnzeigen).toHaveBeenCalledWith('a-1');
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

  it('eine unbekannte Auftragsnummer', async () => {
    port.kinokartenAnzeigen.mockRejectedValue(problem('kartenverkauf:auftrag-unbekannt'));
    expect((await suche()).text).toContain('Zu dieser Auftragsnummer gibt es keine Kinokarten.');
  });
});
