import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ergaenzeDialog } from '../../../../testing/dialog';
import { WochenplanErstellenPort } from '../../application/wochenplan-erstellen.port';
import { FilmAuswahl, FilmId } from '../../domain/film';
import { FilmePage } from './filme-page';
import { niemandAngemeldet } from '../../../../testing/anmeldung';

const LAEDT = 'Filme werden geladen …';
const LEER = 'Noch keine Filme angelegt. Mit „Neuer Film“ legst du den ersten an.';
const GESCHEITERT = 'Die Filme konnten nicht geladen werden.';

const film = (filmId: string, titel: string, angaben: Partial<FilmAuswahl> = {}): FilmAuswahl => ({
  filmId: filmId as FilmId,
  titel,
  laufzeit: 'PT2H34M',
  altersfreigabe: 'FSK16',
  verleihvorgaben: [],
  werbung: [],
  dauerAlsFilmvorstellung: 'PT2H44M',
  ...angaben,
});

const casablanca = film('c', 'Casablanca');
const paddington = film('p', 'Paddington', {
  laufzeit: 'PT1H35M',
  altersfreigabe: 'FSK0',
  werbung: [
    { titel: 'Limonade', dauer: 'PT45S' },
    { titel: 'Stadtwerke', dauer: 'PT1M30S' },
  ],
  dauerAlsFilmvorstellung: 'PT1H47M15S',
});
const pulpFiction = film('f', 'Pulp Fiction', {
  verleihvorgaben: ['mindestens zwei Wochen im größten Saal', 'täglich nach 20 Uhr'],
  werbung: [{ titel: 'Limonade', dauer: 'PT16M' }],
  dauerAlsFilmvorstellung: 'PT3H',
});

describe('Seite Filme: FilmeZurPlanungAnzeigen', () => {
  const port = {
    filmAnlegen: vi.fn<WochenplanErstellenPort['filmAnlegen']>(),
    filmeZurPlanungAnzeigen: vi.fn<WochenplanErstellenPort['filmeZurPlanungAnzeigen']>(),
  };
  let fixture: ComponentFixture<FilmePage>;
  let seite: HTMLElement;

  beforeAll(ergaenzeDialog);

  beforeEach(() => {
    port.filmAnlegen.mockReset();
    port.filmeZurPlanungAnzeigen.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        niemandAngemeldet,
        { provide: WochenplanErstellenPort, useValue: port },
      ],
    });
  });

  afterEach(() => seite.remove());

  /** whenStable() wartet nicht auf ausstehende Promises, deshalb zuerst die Antwort zustellen. */
  async function stabil(): Promise<void> {
    await new Promise((weiter) => setTimeout(weiter));
    await fixture.whenStable();
  }

  async function oeffneSeite(): Promise<void> {
    fixture = TestBed.createComponent(FilmePage);
    seite = fixture.nativeElement;
    document.body.appendChild(seite);
    await stabil();
  }

  async function oeffneSeiteMit(...filme: FilmAuswahl[]): Promise<void> {
    port.filmeZurPlanungAnzeigen.mockResolvedValueOnce(filme);
    await oeffneSeite();
  }

  /** Das nächste Laden antwortet erst auf Zuruf. */
  function haltLadenAn() {
    let liefere!: (filme: readonly FilmAuswahl[]) => void;
    let scheitere!: (fehler: unknown) => void;
    port.filmeZurPlanungAnzeigen.mockReturnValueOnce(
      new Promise((resolve, reject) => {
        liefere = resolve;
        scheitere = reject;
      }),
    );
    return { liefere, scheitere };
  }

  const text = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const knopf = (name: string) =>
    Array.from(seite.querySelectorAll('button')).find(
      (k) => (k.getAttribute('aria-label') ?? text(k)) === name,
    ) as HTMLButtonElement;
  const zeilen = () => Array.from(seite.querySelectorAll('tbody tr:not(.einzelheiten)'));
  const titel = () => zeilen().map((z) => text(z.querySelector('th[scope=row]')));
  const zellen = (zeile: Element) => Array.from(zeile.querySelectorAll('th, td')).map(text);
  const hervorgehoben = () => Array.from(seite.querySelectorAll('tr.neu'));
  const einzelheiten = (von: HTMLButtonElement) =>
    document.getElementById(von.getAttribute('aria-controls') ?? '') as HTMLElement;
  const ansage = () => text(seite.querySelector('main [aria-live=polite]'));
  const bestaetigung = () => text(seite.querySelector('[role=status]'));
  const stoerung = () => seite.querySelector('main > [role=alert]');

  async function klicke(name: string): Promise<void> {
    knopf(name).click();
    await stabil();
  }

  async function legeAn(neuerTitel: string, id: string): Promise<void> {
    port.filmAnlegen.mockResolvedValueOnce(id as FilmId);
    await klicke('Neuer Film');
    for (const [auswahl, wert] of [
      ['#titel', neuerTitel],
      ['#laufzeit', '154'],
    ]) {
      const feld = seite.querySelector(auswahl) as HTMLInputElement;
      feld.value = wert;
      feld.dispatchEvent(new Event('input'));
    }
    (seite.querySelector('input[type=radio]') as HTMLInputElement).click();
    await klicke('Film anlegen');
  }

  it('lädt: kündigt das Laden an, Film anlegen bleibt möglich', async () => {
    const laden = haltLadenAn();
    await oeffneSeite();

    expect(ansage()).toBe(LAEDT);
    expect(seite.querySelector('table')).toBeNull();
    expect(text(seite)).not.toContain(LEER);
    expect(knopf('Neuer Film').disabled).toBe(false);

    laden.liefere([casablanca]);
    await stabil();
    expect(ansage()).toBe('');
    expect(titel()).toEqual(['Casablanca']);
  });

  it('leer: Es gibt noch keine Filme', async () => {
    await oeffneSeiteMit();

    expect(text(seite)).toContain(LEER);
    expect(seite.querySelector('table')).toBeNull();
    expect(stoerung()).toBeNull();
  });

  it('Erfolg: Tabelle mit Spalten- und Zeilenüberschriften und allen Angaben', async () => {
    await oeffneSeiteMit(casablanca, paddington, pulpFiction);

    expect(Array.from(seite.querySelectorAll('thead th[scope=col]')).map(text)).toEqual([
      'Titel',
      'Laufzeit',
      'Altersfreigabe',
      'Dauer als Filmvorstellung',
      'Verleihvorgaben und Werbung',
      'Bearbeiten',
    ]);
    expect(zeilen().map(zellen)).toEqual([
      ['Casablanca', '154 Min.', 'FSK 16', '164 Min.', 'keine', 'Bearbeiten'],
      ['Paddington', '95 Min.', 'FSK 0', '107 Min. 15 Sek.', '2 Werbespots', 'Bearbeiten'],
      [
        'Pulp Fiction',
        '154 Min.',
        'FSK 16',
        '180 Min.',
        '2 Verleihvorgaben, 1 Werbespot',
        'Bearbeiten',
      ],
    ]);
    expect(zeilen()[0].querySelector('button[aria-expanded]')).toBeNull();
    expect(hervorgehoben()).toEqual([]);
    expect(text(seite.querySelector('.hinweis'))).toBe(
      'Dauer als Filmvorstellung: Werbung, Eisverkauf und Laufzeit zusammen.',
    );
  });

  it('übernimmt die Reihenfolge des Backends', async () => {
    await oeffneSeiteMit(pulpFiction, casablanca, paddington);
    expect(titel()).toEqual(['Pulp Fiction', 'Casablanca', 'Paddington']);
  });

  it('Zwei Filme mit gleichem Titel erscheinen beide', async () => {
    await oeffneSeiteMit(film('1', 'Nosferatu'), film('2', 'Nosferatu'));
    expect(titel()).toEqual(['Nosferatu', 'Nosferatu']);
  });

  it('klappt Einzelheiten mehrerer Filme auf und zu, der Fokus bleibt auf dem Knopf', async () => {
    await oeffneSeiteMit(paddington, pulpFiction);
    const vonPaddington = knopf('2 Werbespots zu Paddington');
    const vonPulpFiction = knopf('2 Verleihvorgaben, 1 Werbespot zu Pulp Fiction');
    for (const k of [vonPaddington, vonPulpFiction]) {
      expect(k.getAttribute('aria-expanded')).toBe('false');
      expect(einzelheiten(k).hidden).toBe(true);
    }

    vonPaddington.click();
    vonPulpFiction.focus();
    vonPulpFiction.click();
    await stabil();

    for (const k of [vonPaddington, vonPulpFiction]) {
      expect(k.getAttribute('aria-expanded')).toBe('true');
      expect(einzelheiten(k).hidden).toBe(false);
    }
    expect(document.activeElement).toBe(vonPulpFiction);
    const ueberschriften = (k: HTMLButtonElement) =>
      Array.from(einzelheiten(k).querySelectorAll('h2')).map(text);
    const punkte = (k: HTMLButtonElement) =>
      Array.from(einzelheiten(k).querySelectorAll('li')).map(text);
    expect(ueberschriften(vonPaddington)).toEqual(['Werbung']);
    expect(punkte(vonPaddington)).toEqual(['Limonade, 45 Sek.', 'Stadtwerke, 1 Min. 30 Sek.']);
    expect(ueberschriften(vonPulpFiction)).toEqual(['Verleihvorgaben', 'Werbung']);
    expect(punkte(vonPulpFiction)).toEqual([
      'mindestens zwei Wochen im größten Saal',
      'täglich nach 20 Uhr',
      'Limonade, 16 Min.',
    ]);

    vonPulpFiction.click();
    await stabil();
    expect(vonPulpFiction.getAttribute('aria-expanded')).toBe('false');
    expect(einzelheiten(vonPulpFiction).hidden).toBe(true);
    expect(einzelheiten(vonPaddington).hidden).toBe(false);
  });

  it('technischer Fehler: Meldung anstelle der Liste, „Erneut versuchen“ lädt neu', async () => {
    port.filmeZurPlanungAnzeigen.mockRejectedValueOnce(new HttpErrorResponse({ status: 500 }));
    await oeffneSeite();

    expect(text(stoerung()?.querySelector('p') ?? null)).toBe(GESCHEITERT);
    expect(seite.querySelector('table')).toBeNull();
    expect(text(seite)).not.toContain(LEER);
    expect(ansage()).toBe('');

    const laden = haltLadenAn();
    knopf('Erneut versuchen').focus();
    await klicke('Erneut versuchen');
    expect(stoerung()).toBeNull();
    expect(ansage()).toBe(LAEDT);
    expect(document.activeElement).toBe(seite.querySelector('h1'));

    laden.liefere([casablanca]);
    await stabil();
    expect(titel()).toEqual(['Casablanca']);
  });

  it('nach dem Anlegen: bisherige Liste bleibt beim Laden stehen, dann ist der neue Film über seine Kennung hervorgehoben', async () => {
    const alt = film('alt', 'Nosferatu');
    await oeffneSeiteMit(alt, pulpFiction);
    const laden = haltLadenAn();

    await legeAn('Nosferatu', 'neu');
    expect((seite.querySelector('dialog') as HTMLDialogElement).open).toBe(false);
    expect(bestaetigung()).toBe('Film „Nosferatu“ wurde angelegt.');
    expect(ansage()).toBe(LAEDT);
    expect(titel()).toEqual(['Nosferatu', 'Pulp Fiction']);
    expect(hervorgehoben()).toEqual([]);

    laden.liefere([alt, film('neu', 'Nosferatu'), pulpFiction]);
    await stabil();
    expect(titel()).toEqual(['Nosferatu', 'Nosferatu', 'Pulp Fiction']);
    expect(hervorgehoben()).toEqual([zeilen()[1]]);
    expect(bestaetigung()).toBe('Film „Nosferatu“ wurde angelegt.');
    expect(document.activeElement).toBe(knopf('Neuer Film'));
  });

  it('nach dem Anlegen des ersten Films verschwindet der Hinweis auf die leere Liste', async () => {
    await oeffneSeiteMit();
    const laden = haltLadenAn();

    await legeAn('Casablanca', 'c');
    expect(text(seite)).not.toContain(LEER);
    expect(ansage()).toBe(LAEDT);

    laden.liefere([casablanca]);
    await stabil();
    expect(hervorgehoben()).toEqual([zeilen()[0]]);
  });

  it('nach dem erneuten Laden sind alle Einzelheiten zugeklappt', async () => {
    await oeffneSeiteMit(pulpFiction);
    const name = '2 Verleihvorgaben, 1 Werbespot zu Pulp Fiction';
    await klicke(name);
    port.filmeZurPlanungAnzeigen.mockResolvedValueOnce([casablanca, pulpFiction]);

    await legeAn('Casablanca', 'c');
    expect(knopf(name).getAttribute('aria-expanded')).toBe('false');
  });

  it('scheitert das Laden nach dem Anlegen, bleibt die Bestätigung stehen', async () => {
    await oeffneSeiteMit(pulpFiction);
    const laden = haltLadenAn();
    await legeAn('Casablanca', 'c');
    laden.scheitere(new HttpErrorResponse({ status: 500 }));
    await stabil();

    expect(bestaetigung()).toBe('Film „Casablanca“ wurde angelegt.');
    expect(text(stoerung()?.querySelector('p') ?? null)).toBe(GESCHEITERT);
    expect(seite.querySelector('table')).toBeNull();

    port.filmeZurPlanungAnzeigen.mockResolvedValueOnce([casablanca, pulpFiction]);
    await klicke('Erneut versuchen');
    expect(bestaetigung()).toBe('Film „Casablanca“ wurde angelegt.');
    expect(hervorgehoben()).toEqual([zeilen()[0]]);
  });

  it('scheitert das Anlegen, wird nicht neu geladen und die Liste bleibt', async () => {
    await oeffneSeiteMit(pulpFiction);
    port.filmAnlegen.mockRejectedValueOnce(new HttpErrorResponse({ status: 500 }));
    await legeAn('Casablanca', 'c');

    expect(port.filmeZurPlanungAnzeigen).toHaveBeenCalledTimes(1);
    expect(titel()).toEqual(['Pulp Fiction']);
    expect(stoerung()).toBeNull();
    expect(seite.querySelector('dialog [role=alert]')).not.toBeNull();
  });
});
