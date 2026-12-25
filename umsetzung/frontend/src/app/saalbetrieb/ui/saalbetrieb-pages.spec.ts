import { problem } from '../../../testing/problem';
import { Seite } from '../../../testing/seite';
import { AblaufplaeneAnsehenPort } from '../application/ablaufplaene-ansehen.port';
import { EinlassKontrollierenPort } from '../application/einlass-kontrollieren.port';
import { Ablaufpunkt, AblaufpunktArt, Tagesablaufplan } from '../domain/ablauf';
import { AblaufplaenePage } from './ablaufplaene-page/ablaufplaene-page';
import { EinlassPage } from './einlass-page/einlass-page';

const punkt = (
  art: AblaufpunktArt,
  bezeichnung: string,
  von: string,
  bis: string,
): Ablaufpunkt => ({
  vorstellungId: 'v-1',
  art,
  bezeichnung,
  beginn: `2027-01-08T${von}:00Z`,
  ende: `2027-01-08T${bis}:00Z`,
  sonderveranstaltung: false,
});
const saal1: Tagesablaufplan = {
  saalId: 's-1',
  saalName: 'Saal 1',
  tag: '2027-01-08',
  ablaufpunkte: [
    punkt('WERBUNG', 'Werbung', '19:00', '19:16'),
    punkt('VERANSTALTUNG', 'Pulp Fiction', '19:16', '21:50'),
  ],
};
const saal2: Tagesablaufplan = {
  ...saal1,
  saalId: 's-2',
  saalName: 'Saal 2',
  ablaufpunkte: [
    {
      ...punkt('VERANSTALTUNG', 'Jazzabend', '18:00', '20:00'),
      vorstellungId: 'v-2',
      sonderveranstaltung: true,
    },
  ],
};

const plaene = {
  gesamtablaufplanAnzeigen: vi.fn<AblaufplaeneAnsehenPort['gesamtablaufplanAnzeigen']>(),
  tagesablaufplanAnzeigen: vi.fn<AblaufplaeneAnsehenPort['tagesablaufplanAnzeigen']>(),
};
const einlass = { kinokarteEntwerten: vi.fn<EinlassKontrollierenPort['kinokarteEntwerten']>() };
const providers = [
  { provide: AblaufplaeneAnsehenPort, useValue: plaene },
  { provide: EinlassKontrollierenPort, useValue: einlass },
];

beforeEach(() => {
  plaene.gesamtablaufplanAnzeigen.mockReset().mockImplementation(async (tag) => ({
    tag,
    saele: tag === '2027-01-08' ? [saal1, saal2] : [],
  }));
  plaene.tagesablaufplanAnzeigen.mockReset().mockResolvedValue(saal2);
  einlass.kinokarteEntwerten.mockReset().mockResolvedValue();
});

describe('Seite Ablaufpläne', () => {
  it('zeigt alle Säle eines Tages, danach nur einen', async () => {
    const seite = await Seite.oeffne(AblaufplaenePage, providers);
    expect(seite.text).toContain('An diesem Tag gibt es keine Vorstellungen.');
    await seite.fuelle('Tag', '2027-01-08');
    expect(seite.text).toContain('Pulp Fiction20:1622:50');
    expect(seite.text).toMatch(/Jazzabend19:0021:00 ?Sonderveranstaltung/);

    await seite.fuelle('Saal', 's-2');
    expect(plaene.tagesablaufplanAnzeigen).toHaveBeenCalledWith('s-2', '2027-01-08');
    expect(seite.element.querySelectorAll('table')).toHaveLength(1);
  });

  it('kein Ablaufplan für den Saal', async () => {
    plaene.tagesablaufplanAnzeigen.mockRejectedValue(problem('saalbetrieb:tagesablauf-unbekannt'));
    const seite = await Seite.oeffne(AblaufplaenePage, providers);
    await seite.fuelle('Tag', '2027-01-08');
    await seite.fuelle('Saal', 's-1');
    expect(seite.text).toContain('Für diesen Saal gibt es an diesem Tag keinen Ablaufplan.');
  });
});

describe('Seite Einlass', () => {
  async function bereit(): Promise<Seite> {
    const seite = await Seite.oeffne(EinlassPage, providers);
    await seite.fuelle('Tag', '2027-01-08');
    return seite;
  }

  it('Zutritt für eine gültige Kinokarte, das Feld ist gleich wieder frei', async () => {
    const seite = await bereit();
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(seite.text).toContain('Wähle zuerst die Vorstellung.');

    expect(seite.text).toContain('20:00 Pulp Fiction, Saal 1');
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.klicke('Prüfen');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledExactlyOnceWith('k-1', 'v-1');
    expect(seite.element.querySelector('[role=status]')?.textContent).toMatch(
      /^\s*Zutritt\s+Kinokarte k-1\s*$/,
    );
    await seite.klicke('Prüfen');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledTimes(1);
  });

  it('ein Scan während der Prüfung geht nicht verloren, jedes Ergebnis nennt seine Kinokarte', async () => {
    let antworte = (): void => undefined;
    einlass.kinokarteEntwerten
      .mockImplementationOnce(() => new Promise<void>((fertig) => (antworte = fertig)))
      .mockRejectedValueOnce(problem('saalbetrieb:kinokarte-bereits-entwertet'));
    const seite = await bereit();
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    await seite.fuelle('Kartennummer', 'k-2');
    await seite.klicke('Prüfen');
    expect(seite.text).toContain('Wird geprüft');
    expect(seite.text).not.toContain('Zutritt');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledTimes(1);

    antworte();
    await vi.waitFor(() => expect(einlass.kinokarteEntwerten).toHaveBeenCalledTimes(2));
    await seite.ruhe();
    expect(einlass.kinokarteEntwerten).toHaveBeenLastCalledWith('k-2', 'v-1');
    expect(seite.text).toMatch(/Zutritt Kinokarte k-1/);
    expect(seite.text).toMatch(/wurde schon gescannt\. ?Kinokarte k-2/);
    expect(seite.text).not.toContain('Wird geprüft');
  });

  it.each([
    ['kinokarte-unbekannt', 'gibt es nicht'],
    ['kinokarte-gesperrt', 'wurde zurückgegeben'],
    ['kinokarte-bereits-entwertet', 'wurde schon gescannt'],
    ['falsche-vorstellung', 'gilt für eine andere Vorstellung'],
  ])('kein Zutritt: %s', async (type, text) => {
    einlass.kinokarteEntwerten.mockRejectedValue(problem(`saalbetrieb:${type}`));
    const seite = await bereit();
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(seite.text).toContain(`Kein Zutritt: Diese Kinokarte ${text}`);
    expect(seite.element.querySelector('[role=status]')?.textContent?.trim()).toBe('');
  });
});
