import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { WochenplanAnsehenPort } from '../../application/wochenplan-ansehen.port';
import { WochenplanPage } from './wochenplan-page';

describe('Seite Wochenplan', () => {
  const wochenplanAnzeigen = vi.fn<WochenplanAnsehenPort['wochenplanAnzeigen']>();
  const oeffne = (data = {}) =>
    Seite.oeffne(
      WochenplanPage,
      [{ provide: WochenplanAnsehenPort, useValue: { wochenplanAnzeigen } }],
      data,
    );

  beforeEach(() => {
    wochenplanAnzeigen.mockReset().mockResolvedValue({
      wochenplanId: 'w-1',
      ersterTag: '2027-01-07',
      eintraege: [
        {
          vorstellungId: 'v-1',
          art: 'FILMVORSTELLUNG',
          titel: 'Pulp Fiction',
          altersfreigabe: 'FSK16',
          saalName: 'Saal 1',
          beginn: '2027-01-08T23:30:00Z',
          ende: '2027-01-09T02:00:00Z',
          kartenpreis: { betrag: '11.00', waehrung: 'EUR' },
        },
      ],
    });
  });

  const links = (seite: Seite) =>
    Array.from(seite.element.querySelectorAll('a')).map((a) => a.getAttribute('href'));

  it('führt Kinobesucher zum Kauf, aber nicht in die Planung', async () => {
    const seite = await oeffne();
    // Nach Mitternacht beginnt der nächste Tag.
    expect(seite.text).toContain('Samstag, 09.01.2027');
    expect(seite.text).toMatch(/Pulp Fiction00:30 ?Kaufen ?Saal 1FSK 1611,00 €/);
    expect(links(seite)).toEqual([
      '/programm/wochenplan',
      '/kartenverkauf/kinokarten',
      '/kartenverkauf/vorstellung/v-1',
    ]);
  });

  it('führt die Kasse zum Verkauf an der Kasse', async () => {
    expect(links(await oeffne({ kasse: true }))).toContain('/kartenverkauf/kasse/vorstellung/v-1');
  });

  it('noch nicht freigegeben', async () => {
    wochenplanAnzeigen.mockRejectedValue(problem('programm:wochenplan-unbekannt'));
    expect((await oeffne()).text).toContain('Für diese Kinowoche gibt es noch keinen Wochenplan.');
  });
});
