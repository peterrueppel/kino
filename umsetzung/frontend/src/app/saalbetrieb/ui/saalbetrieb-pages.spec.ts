import { problem } from '../../../testing/problem';
import { Seite } from '../../../testing/seite';
import { AblaufplaeneAnsehenPort } from '../application/ablaufplaene-ansehen.port';
import { EinlassKontrollierenPort } from '../application/einlass-kontrollieren.port';
import { GeraetPort, Kamera, KameraFehler, KameraStoerung } from '../application/geraet.port';
import { Ablaufpunkt, AblaufpunktArt, Einlass, Tagesablaufplan } from '../domain/ablauf';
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

const einlassFuer = (
  vorstellungId: string,
  titel: string,
  saalName: string,
  [vorstellungsbeginn, beginn, ende]: [string, string, string],
): Einlass => ({
  vorstellungId,
  titel,
  saalName,
  vorstellungsbeginn: `2027-01-08T${vorstellungsbeginn}:00Z`,
  beginn: `2027-01-08T${beginn}:00Z`,
  ende: `2027-01-08T${ende}:00Z`,
});
const PULP = einlassFuer('v-1', 'Pulp Fiction', 'Saal 1', ['19:00', '18:00', '19:46']);
const JAZZ = einlassFuer('v-2', 'Jazzabend', 'Saal 2', ['18:30', '17:30', '19:00']);
/** Für beide ist gerade Einlass. */
const BEIDE = new Date('2027-01-08T18:30:00Z');

const plaene = {
  gesamtablaufplanAnzeigen: vi.fn<AblaufplaeneAnsehenPort['gesamtablaufplanAnzeigen']>(),
  tagesablaufplanAnzeigen: vi.fn<AblaufplaeneAnsehenPort['tagesablaufplanAnzeigen']>(),
};
const einlass = {
  einlassAnzeigen: vi.fn<EinlassKontrollierenPort['einlassAnzeigen']>(),
  kinokarteEntwerten: vi.fn<EinlassKontrollierenPort['kinokarteEntwerten']>(),
};
const geraet = {
  kameraOeffnen: vi.fn<GeraetPort['kameraOeffnen']>(),
  signalGeben: vi.fn<GeraetPort['signalGeben']>(),
  tonVorbereiten: vi.fn<GeraetPort['tonVorbereiten']>(),
};
const providers = [
  { provide: AblaufplaeneAnsehenPort, useValue: plaene },
  { provide: EinlassKontrollierenPort, useValue: einlass },
  { provide: GeraetPort, useValue: geraet },
];

beforeEach(() => {
  plaene.gesamtablaufplanAnzeigen.mockReset().mockImplementation(async (tag) => ({
    tag,
    saele: tag === '2027-01-08' ? [saal1, saal2] : [],
  }));
  plaene.tagesablaufplanAnzeigen.mockReset().mockResolvedValue(saal2);
  einlass.einlassAnzeigen.mockReset().mockResolvedValue([JAZZ, PULP]);
  einlass.kinokarteEntwerten.mockReset().mockResolvedValue();
  geraet.signalGeben.mockReset();
});

describe('Seite Ablaufpläne', () => {
  it('zeigt alle Säle eines Tages, danach nur einen', async () => {
    const seite = await Seite.oeffne(AblaufplaenePage, providers);
    expect(seite.text).toContain('An diesem Tag gibt es keine Vorstellungen.');
    await seite.fuelle('Tag', '2027-01-08');
    expect(seite.text).toContain('Pulp Fiction20:1622:50');
    expect(seite.text).toMatch(/Jazzabend ?Sonderveranstaltung ?19:0021:00/);
    expect(seite.element.querySelector('h1')?.textContent).toContain(
      'Ablaufpläne, Freitag, 08.01.2027',
    );

    await seite.fuelle('Saal', 's-2');
    expect(plaene.tagesablaufplanAnzeigen).toHaveBeenCalledWith('s-2', '2027-01-08');
    expect(seite.element.querySelectorAll('table')).toHaveLength(1);
  });

  it('meldet das Laden, der Ausdruck nennt den Tag der gezeigten Pläne', async () => {
    const seite = await Seite.oeffne(AblaufplaenePage, providers);
    await seite.fuelle('Tag', '2027-01-08');
    expect(seite.text).not.toContain('wird geladen');
    plaene.gesamtablaufplanAnzeigen.mockReturnValue(new Promise(() => undefined));
    await seite.fuelle('Tag', '2027-01-09');
    expect(seite.text).toContain('Ablaufplan wird geladen …');
    expect(seite.element.querySelector('h1')?.textContent).toContain('08.01.2027');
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
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: BEIDE });
  });
  afterEach(() => vi.useRealTimers());

  const bereit = (): Promise<Seite> => Seite.oeffne(EinlassPage, providers);
  const auswahl = (seite: Seite): (string | undefined)[] =>
    Array.from(seite.element.querySelectorAll('option')).map((o) => o.textContent?.trim());
  const gewaehlt = (seite: Seite): string | undefined =>
    seite.element.querySelector('select')?.selectedOptions[0]?.textContent?.trim();
  const vergehen = async (seite: Seite, minuten: number): Promise<void> => {
    vi.advanceTimersByTime(minuten * 60_000);
    await seite.ruhe();
  };

  it('Zutritt für eine gültige Kinokarte, das Feld ist gleich wieder frei', async () => {
    const seite = await bereit();
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(seite.text).toContain('Wähle zuerst die Vorstellung.');

    expect(seite.text).toContain('20:00 Pulp Fiction, Saal 1');
    // Der nächste Scan darf sich nicht anhängen.
    expect(seite.fokus).toBe('Kartennummer');
    expect((document.activeElement as HTMLInputElement).value).toBe('');
    expect(einlass.kinokarteEntwerten).not.toHaveBeenCalled();
    expect(geraet.signalGeben).toHaveBeenCalledExactlyOnceWith(false, true);
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledExactlyOnceWith('k-1', 'v-1');
    expect(geraet.signalGeben).toHaveBeenLastCalledWith(true, true);
    expect(seite.element.querySelector('[role=status]')?.textContent).toMatch(
      /^\s*Zutritt\s+Kinokarte k-1\s*$/,
    );
    await seite.klicke('Prüfen');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledTimes(1);
    expect(seite.fehlerAm('Kartennummer')).toBe('Gib die Kartennummer ein.');
    expect(seite.fokus).toBe('Kartennummer');
    await seite.fuelle('Kartennummer', 'k-2');
    expect(seite.fehlerAm('Kartennummer')).toBeUndefined();
  });

  it('bietet nur Vorstellungen an, für die gerade Einlass ist, und rückt mit der Uhrzeit weiter', async () => {
    vi.setSystemTime(new Date('2027-01-08T17:59:00Z'));
    const seite = await bereit();
    expect(auswahl(seite)).toEqual(['Bitte wählen', '19:30 Jazzabend, Saal 2']);
    expect(gewaehlt(seite)).toBe('19:30 Jazzabend, Saal 2');

    await vergehen(seite, 2);
    expect(auswahl(seite)).toEqual([
      'Bitte wählen',
      '19:30 Jazzabend, Saal 2',
      '20:00 Pulp Fiction, Saal 1',
    ]);
    expect(gewaehlt(seite)).toBe('19:30 Jazzabend, Saal 2');

    // Die gewählte bleibt nach dem Ende ihres Einlasses stehen, bis eine andere gewählt ist.
    await vergehen(seite, 65);
    expect(gewaehlt(seite)).toBe('19:30 Jazzabend, Saal 2');
    await seite.fuelle('Vorstellung', 'v-1');
    expect(auswahl(seite)).toEqual(['Bitte wählen', '20:00 Pulp Fiction, Saal 1']);
  });

  it('wählt bei zwei möglichen Vorstellungen keine aus', async () => {
    expect(gewaehlt(await bereit())).toBe('Bitte wählen');
  });

  it('lädt alle 5 Minuten neu, ein Fehler dabei nimmt die gewählte Vorstellung nicht weg', async () => {
    const seite = await bereit();
    await seite.fuelle('Vorstellung', 'v-1');
    einlass.einlassAnzeigen.mockRejectedValue(new Error('Netz weg'));
    await vergehen(seite, 4);
    expect(einlass.einlassAnzeigen).toHaveBeenCalledTimes(1);
    await vergehen(seite, 1);
    expect(einlass.einlassAnzeigen).toHaveBeenCalledTimes(2);
    expect(seite.text).toContain('Die Vorstellungen konnten nicht geladen werden.');
    expect(gewaehlt(seite)).toBe('20:00 Pulp Fiction, Saal 1');
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledExactlyOnceWith('k-1', 'v-1');
  });

  it.each([
    [
      '2027-01-08T12:00:00Z',
      'Gerade ist kein Einlass. Der nächste beginnt um 18:30 Uhr für Jazzabend, Saal 2.',
    ],
    [
      '2027-01-07T12:00:00Z',
      'Der nächste beginnt am Freitag, 08.01.2027, um 18:30 Uhr für Jazzabend, Saal 2.',
    ],
    ['2027-01-08T20:00:00Z', 'Gerade ist kein Einlass, auch heute und morgen beginnt keiner mehr.'],
  ])('kein Einlass um %s', async (jetzt, text) => {
    vi.setSystemTime(new Date(jetzt));
    const seite = await bereit();
    expect(seite.text).toContain(text);
    expect(auswahl(seite)).toEqual(['Bitte wählen']);
    await seite.klicke('Mit Kamera scannen');
    expect(seite.text).not.toContain('Wähle zuerst');
    expect(geraet.kameraOeffnen).not.toHaveBeenCalled();
  });

  it('meldet das Laden', async () => {
    einlass.einlassAnzeigen.mockReturnValue(new Promise(() => undefined));
    expect((await bereit()).text).toContain('Vorstellungen werden geladen …');
  });

  it('der Ton lässt sich ausschalten und bleibt es auch mit der Kamera', async () => {
    const seite = await bereit();
    await seite.klicke('Ton an');
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(geraet.signalGeben).toHaveBeenCalledExactlyOnceWith(true, false);
    geraet.kameraOeffnen.mockResolvedValue({
      aufnahme: null as unknown as MediaStream,
      hatLicht: false,
      lesen: vi.fn(),
      lichtSchalten: vi.fn(),
      schliessen: vi.fn(),
    });
    await seite.klicke('Mit Kamera scannen');
    expect(seite.knopf('Ton aus')).toBeTruthy();
  });

  it('kein Zutritt, wenn der Einlass inzwischen zu Ende ist', async () => {
    einlass.kinokarteEntwerten.mockRejectedValue(problem('saalbetrieb:kein-einlass'));
    const seite = await bereit();
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(seite.text).toContain('Kein Zutritt: Für diese Vorstellung ist gerade kein Einlass.');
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
    await seite.klicke('Prüfen');
    expect(seite.fehlerAm('Kartennummer')).toBeUndefined();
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

describe('Einlass mit der Kamera', () => {
  let zeige: (text: string) => void;
  let brichAb: () => void;
  const lichtSchalten = vi.fn<Kamera['lichtSchalten']>();
  const schliessen = vi.fn<Kamera['schliessen']>();

  beforeEach(() => {
    lichtSchalten.mockReset().mockResolvedValue();
    schliessen.mockReset();
    geraet.kameraOeffnen.mockReset().mockImplementation(async () => ({
      aufnahme: null as unknown as MediaStream,
      hatLicht: true,
      lesen: (_, gelesen, abgebrochen) => {
        zeige = gelesen;
        brichAb = abgebrochen;
      },
      lichtSchalten,
      schliessen,
    }));
    vi.useFakeTimers({
      toFake: ['Date', 'performance', 'setTimeout', 'clearTimeout'],
      now: BEIDE,
    });
    geraet.kameraOeffnen.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  async function scannend(): Promise<Seite> {
    const seite = await Seite.oeffne(EinlassPage, providers);
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.klicke('Mit Kamera scannen');
    expect(seite.text).toContain('20:00 Pulp Fiction, Saal 1');
    return seite;
  }
  async function halte(seite: Seite, kartennummer: string): Promise<void> {
    zeige(kartennummer);
    await seite.ruhe();
  }
  const vergehen = async (seite: Seite, ms: number): Promise<void> => {
    vi.advanceTimersByTime(ms);
    await seite.ruhe();
  };

  it('braucht zuerst eine Vorstellung', async () => {
    const seite = await Seite.oeffne(EinlassPage, providers);
    await seite.klicke('Mit Kamera scannen');
    expect(seite.text).toContain('Wähle zuerst die Vorstellung.');
    expect(seite.fokus).toBe('Vorstellung');
    expect(geraet.kameraOeffnen).not.toHaveBeenCalled();
  });

  it.each<[KameraFehler, string]>([
    ['KameraNichtErlaubt', 'Der Browser darf die Kamera nicht benutzen.'],
    ['KameraOhneHttps', 'Die Kamera geht nur über eine sichere Verbindung (HTTPS).'],
    ['KameraFehlt', 'Dieses Gerät hat keine Kamera.'],
    ['KameraBelegt', 'Die Kamera lässt sich nicht starten.'],
  ])('%s: Eingabe von Hand geht weiter', async (art, text) => {
    geraet.kameraOeffnen.mockRejectedValue(new KameraStoerung(art));
    const seite = await Seite.oeffne(EinlassPage, providers);
    await seite.fuelle('Vorstellung', 'v-1');
    await seite.klicke('Mit Kamera scannen');
    expect(seite.text).toContain(text);
    await seite.fuelle('Kartennummer', 'k-1');
    await seite.klicke('Prüfen');
    expect(seite.text).toContain('Zutritt Kinokarte k-1');
  });

  it('Zutritt verschwindet von selbst, die nächste Kinokarte geht sofort', async () => {
    const seite = await scannend();
    await halte(seite, 'k-1');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledExactlyOnceWith('k-1', 'v-1');
    expect(seite.text).toContain('ZutrittKinokarte k-1');
    expect(geraet.signalGeben).toHaveBeenCalledExactlyOnceWith(true, true);

    await vergehen(seite, 1000);
    await halte(seite, 'k-2');
    await vergehen(seite, 2400);
    expect(seite.text).toContain('ZutrittKinokarte k-2');
    await vergehen(seite, 200);
    expect(seite.text).not.toContain('Zutritt');
    expect(seite.text).toContain('QR-Code der Kinokarte in den Rahmen halten');
  });

  it('dieselbe Kinokarte zählt erst wieder, wenn sie 3 Sekunden nicht im Bild war', async () => {
    const seite = await scannend();
    for (let sekunden = 0; sekunden < 10; sekunden += 2) {
      await halte(seite, 'k-1');
      await vergehen(seite, 2000);
    }
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledTimes(1);
    await vergehen(seite, 1000);
    await halte(seite, 'k-1');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledTimes(2);
  });

  it('kein Zutritt bleibt stehen, bis der Einlasser weiter scannt', async () => {
    einlass.kinokarteEntwerten.mockRejectedValueOnce(
      problem('saalbetrieb:kinokarte-bereits-entwertet'),
    );
    const seite = await scannend();
    await halte(seite, 'k-1');
    expect(seite.text).toContain('Kein ZutrittDiese Kinokarte wurde schon gescannt.');
    expect(geraet.signalGeben).toHaveBeenCalledExactlyOnceWith(false, true);
    expect(document.activeElement).toBe(seite.knopf('Weiter scannen'));

    await vergehen(seite, 60_000);
    await halte(seite, 'k-2');
    expect(einlass.kinokarteEntwerten).toHaveBeenCalledTimes(1);

    // Die nächste Kinokarte lag schon im Bild, sie darf nicht verloren gehen.
    await seite.klicke('Weiter scannen');
    await halte(seite, 'k-2');
    expect(einlass.kinokarteEntwerten).toHaveBeenLastCalledWith('k-2', 'v-1');
    expect(seite.text).toContain('ZutrittKinokarte k-2');
  });

  it('nicht geprüft: dieselbe Kinokarte darf sofort noch einmal', async () => {
    einlass.kinokarteEntwerten.mockRejectedValueOnce(new Error('Netz weg'));
    const seite = await scannend();
    await halte(seite, 'k-1');
    expect(seite.text).toContain('Nicht geprüftDie Kinokarte konnte nicht geprüft werden.');
    await seite.klicke('Weiter scannen');
    await halte(seite, 'k-1');
    expect(seite.text).toContain('ZutrittKinokarte k-1');
  });

  it.each(['https://example.org/speisekarte', 'WIFI:T:WPA;S:Kino;;', '..', 'x'.repeat(5000)])(
    'fremder QR-Code: %.40s',
    async (inhalt) => {
      const seite = await scannend();
      await halte(seite, inhalt);
      expect(seite.text).toContain('Kein ZutrittDiese Kinokarte gibt es nicht.');
      expect(einlass.kinokarteEntwerten).not.toHaveBeenCalled();
    },
  );

  it('schaltet Ton und Licht', async () => {
    const seite = await scannend();
    await seite.klicke('Ton an');
    await halte(seite, 'k-1');
    expect(geraet.signalGeben).toHaveBeenCalledExactlyOnceWith(true, false);
    await seite.klicke('Licht aus');
    expect(lichtSchalten).toHaveBeenLastCalledWith(true);
    lichtSchalten.mockRejectedValueOnce(new Error());
    await seite.klicke('Licht an');
    expect(seite.knopf('Licht an').getAttribute('aria-pressed')).toBe('true');
  });

  it('Beenden schaltet die Kamera aus und führt zurück zur Wahl', async () => {
    const seite = await scannend();
    await seite.klicke('Beenden');
    expect(schliessen).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(seite.knopf('Mit Kamera scannen'));
    expect(seite.text).toContain('Kartennummer');
  });

  it('meldet, wenn die Kamera ausfällt', async () => {
    const seite = await scannend();
    brichAb();
    await seite.ruhe();
    expect(schliessen).toHaveBeenCalledOnce();
    expect(seite.text).toContain('Die Kamera lässt sich nicht starten.');
  });
});
