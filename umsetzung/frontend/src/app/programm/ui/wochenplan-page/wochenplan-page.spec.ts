import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { WochenplanAnsehenPort } from '../../application/wochenplan-ansehen.port';
import { FilmId } from '../../domain/film';
import { WochenplanPage } from './wochenplan-page';

describe('Seite Wochenplan', () => {
  const wochenplanAnzeigen = vi.fn<WochenplanAnsehenPort['wochenplanAnzeigen']>();
  const oeffne = () =>
    Seite.oeffne(WochenplanPage, [
      { provide: WochenplanAnsehenPort, useValue: { wochenplanAnzeigen } },
    ]);

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-08T19:30:00Z') });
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

  afterEach(() => vi.useRealTimers());

  const links = (seite: Seite) =>
    Array.from(seite.element.querySelectorAll('a')).map((a) => a.getAttribute('href'));

  it('führt Kinobesucher zum Kauf, aber nicht in die Planung', async () => {
    const seite = await oeffne();
    // Nach Mitternacht beginnt der nächste Tag.
    expect(seite.text).toContain('Samstag, 09.01.2027');
    expect(seite.text).toMatch(/Pulp Fiction00:30 ?Kaufen ?Saal 1 ?FSK 16 ?11,00 €/);
    expect(links(seite)).toEqual([
      '/programm/wochenplan',
      '/kartenverkauf/kinokarten',
      '/kartenverkauf/vorstellung/v-1',
    ]);
  });

  it('verkauft nichts mehr, sobald die Vorstellung begonnen hat', async () => {
    vi.setSystemTime(new Date('2027-01-08T23:30:00Z'));
    const seite = await oeffne();
    expect(seite.text).toMatch(/00:30 ?Hat begonnen ?Saal 1/);
    expect(links(seite)).not.toContain('/kartenverkauf/vorstellung/v-1');
  });

  const vorstellung = (
    vorstellungId: string,
    titel: string,
    filmId?: string,
    adresse?: string,
  ) => ({
    vorstellungId,
    art: 'FILMVORSTELLUNG' as const,
    filmId: filmId as FilmId | undefined,
    titel,
    saalName: 'Saal 1',
    beginn: '2027-01-08T19:00:00Z',
    ende: '2027-01-08T22:00:00Z',
    kartenpreis: { betrag: '11.00', waehrung: 'EUR' },
    filmplakat: adresse ? { adresse } : undefined,
  });
  const bilder = (seite: Seite) => Array.from(seite.element.querySelectorAll('img'));

  it('zeigt Kinobesuchern jedes Filmplakat einmal', async () => {
    const adresse = 'https://filmplakate.example/pulp-fiction.jpg';
    wochenplanAnzeigen.mockResolvedValue({
      wochenplanId: 'w-1',
      ersterTag: '2027-01-07',
      eintraege: [
        // Beim Planen festgehalten: erst ohne, dann mit, zuletzt mit einem anderen Filmplakat.
        vorstellung('v-0', 'Pulp Fiction', 'f-1'),
        vorstellung('v-1', 'Pulp Fiction', 'f-1', adresse),
        vorstellung('v-2', 'Pulp Fiction', 'f-1', 'https://filmplakate.example/neu.jpg'),
        vorstellung('v-3', 'Casablanca', 'f-2'),
        { ...vorstellung('v-4', 'Jazz-Abend'), art: 'KONZERT' },
      ],
    });
    const seite = await oeffne();
    expect(bilder(seite).map((b) => [b.alt, b.src])).toEqual([
      ['Filmplakat zu Pulp Fiction', adresse],
    ]);
    const filme = seite.element.querySelectorAll('app-filmplakate li');
    expect(Array.from(filme).map((f) => f.querySelector('.titel')?.textContent)).toEqual([
      'Pulp Fiction',
      'Casablanca',
    ]);

    bilder(seite)[0].dispatchEvent(new Event('error'));
    await seite.ruhe();
    expect(bilder(seite)).toEqual([]);
    expect(seite.element.querySelector('app-filmplakate .ersatz')?.textContent).toBe(
      'Pulp Fiction',
    );
  });

  it('noch nicht freigegeben', async () => {
    wochenplanAnzeigen.mockRejectedValue(problem('programm:wochenplan-unbekannt'));
    expect((await oeffne()).text).toContain('Für diese Kinowoche gibt es noch keinen Wochenplan.');
  });
});
