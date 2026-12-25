import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { FilmAuswahl, FilmId } from '../domain/film';
import { WochenplanErstellenFacade } from './wochenplan-erstellen.facade';
import { FilmAnlegen, WochenplanErstellenPort } from './wochenplan-erstellen.port';

const command: FilmAnlegen = {
  titel: 'Pulp Fiction',
  laufzeit: 'PT154M',
  altersfreigabe: 'FSK16',
};

const problem = (status: number, type: string) =>
  new HttpErrorResponse({ status, error: { type, title: type, status } });

describe('WochenplanErstellenFacade: FilmAnlegen', () => {
  const port = {
    filmAnlegen: vi.fn<WochenplanErstellenPort['filmAnlegen']>(),
    filmeZurPlanungAnzeigen: vi.fn<WochenplanErstellenPort['filmeZurPlanungAnzeigen']>(),
  };
  let facade: WochenplanErstellenFacade;

  beforeEach(() => {
    port.filmAnlegen.mockReset();
    TestBed.configureTestingModule({
      providers: [WochenplanErstellenFacade, { provide: WochenplanErstellenPort, useValue: port }],
    });
    facade = TestBed.inject(WochenplanErstellenFacade);
  });

  it('lädt während des Anlegens, sendet nicht doppelt und meldet dann den Titel', async () => {
    let fertig!: (id: FilmId) => void;
    port.filmAnlegen.mockReturnValue(new Promise<FilmId>((resolve) => (fertig = resolve)));

    const erster = facade.filmAnlegen(command);
    expect(facade.laedt()).toBe(true);
    expect(await facade.filmAnlegen(command)).toBe(false);

    fertig('1' as FilmId);
    expect(await erster).toBe(true);
    expect(port.filmAnlegen).toHaveBeenCalledTimes(1);
    expect(facade.laedt()).toBe(false);
    expect(facade.angelegterTitel()).toBe('Pulp Fiction');
    expect(facade.angelegterFilm()).toBe('1');
    expect(facade.filmeLaden()).toBe(false);
  });

  it.each([
    ['FilmtitelFehlt', problem(409, 'urn:problem:programm:filmtitel-fehlt')],
    ['UngueltigeLaufzeit', problem(409, 'urn:problem:programm:ungueltige-laufzeit')],
    ['technisch', problem(400, 'urn:problem:validation')],
    ['technisch', new HttpErrorResponse({ status: 0 })],
  ])('bildet auf %s ab', async (erwartet, fehler) => {
    port.filmAnlegen.mockRejectedValue(fehler);

    expect(await facade.filmAnlegen(command)).toBe(false);
    expect(facade.fehler()).toBe(erwartet);
    expect(facade.laedt()).toBe(false);
    expect(facade.angelegterTitel()).toBeUndefined();
    expect(facade.angelegterFilm()).toBeUndefined();
    expect(facade.filmeLadenGescheitert()).toBe(false);
  });
});

describe('WochenplanErstellenFacade: FilmeZurPlanungAnzeigen', () => {
  const film = (filmId: string, titel: string): FilmAuswahl => ({
    filmId: filmId as FilmId,
    titel,
    laufzeit: 'PT2H34M',
    altersfreigabe: 'FSK16',
    verleihvorgaben: [],
    werbung: [],
    dauerAlsFilmvorstellung: 'PT2H44M',
  });
  const bisherige = [film('1', 'Pulp Fiction')];
  const neue = [film('2', 'Casablanca'), film('1', 'Pulp Fiction')];

  const port = {
    filmAnlegen: vi.fn<WochenplanErstellenPort['filmAnlegen']>(),
    filmeZurPlanungAnzeigen: vi.fn<WochenplanErstellenPort['filmeZurPlanungAnzeigen']>(),
  };
  let facade: WochenplanErstellenFacade;

  beforeEach(() => {
    port.filmeZurPlanungAnzeigen.mockReset();
    TestBed.configureTestingModule({
      providers: [WochenplanErstellenFacade, { provide: WochenplanErstellenPort, useValue: port }],
    });
    facade = TestBed.inject(WochenplanErstellenFacade);
  });

  it('lädt die Filme, ohne FilmAnlegen zu sperren', async () => {
    port.filmeZurPlanungAnzeigen.mockResolvedValue(neue);

    const laden = facade.ladeFilmeZurPlanungAnzeigen();
    expect(facade.filmeLaden()).toBe(true);
    expect(facade.laedt()).toBe(false);
    expect(facade.filme()).toBeUndefined();

    await laden;
    expect(facade.filmeLaden()).toBe(false);
    expect(facade.filme()).toEqual(neue);
  });

  it('behält beim erneuten Laden die bisherigen Filme, bis die neuen da sind', async () => {
    port.filmeZurPlanungAnzeigen.mockResolvedValueOnce(bisherige).mockResolvedValueOnce(neue);
    await facade.ladeFilmeZurPlanungAnzeigen();

    const laden = facade.ladeFilmeZurPlanungAnzeigen();
    expect(facade.filme()).toEqual(bisherige);
    await laden;
    expect(facade.filme()).toEqual(neue);
  });

  it('technischer Fehler: getrennt vom Fehler des Anlegens, erneutes Laden hilft', async () => {
    port.filmeZurPlanungAnzeigen
      .mockRejectedValueOnce(new HttpErrorResponse({ status: 500 }))
      .mockResolvedValueOnce(neue);
    await facade.ladeFilmeZurPlanungAnzeigen();
    expect(facade.filmeLadenGescheitert()).toBe(true);
    expect(facade.filme()).toBeUndefined();
    expect(facade.fehler()).toBeUndefined();

    await facade.ladeFilmeZurPlanungAnzeigen();
    expect(facade.filmeLadenGescheitert()).toBe(false);
    expect(facade.filme()).toEqual(neue);
  });

  it.each(['Antwort', 'Fehler'])('eine überholte %s ändert nichts mehr', async (art) => {
    let alteAntwort!: (filme: readonly FilmAuswahl[]) => void;
    let alterFehler!: (fehler: unknown) => void;
    port.filmeZurPlanungAnzeigen
      .mockReturnValueOnce(
        new Promise((resolve, reject) => {
          alteAntwort = resolve;
          alterFehler = reject;
        }),
      )
      .mockResolvedValueOnce(neue);

    const erstes = facade.ladeFilmeZurPlanungAnzeigen();
    await facade.ladeFilmeZurPlanungAnzeigen();
    if (art === 'Antwort') {
      alteAntwort(bisherige);
    } else {
      alterFehler(new HttpErrorResponse({ status: 500 }));
    }
    await erstes;

    expect(facade.filme()).toEqual(neue);
    expect(facade.filmeLadenGescheitert()).toBe(false);
    expect(facade.filmeLaden()).toBe(false);
  });

  it('eine überholte Antwort beendet das laufende Laden nicht', async () => {
    let antworte!: (filme: readonly FilmAuswahl[]) => void;
    port.filmeZurPlanungAnzeigen
      .mockResolvedValueOnce(bisherige)
      .mockReturnValueOnce(new Promise((resolve) => (antworte = resolve)));

    const erstes = facade.ladeFilmeZurPlanungAnzeigen();
    const zweites = facade.ladeFilmeZurPlanungAnzeigen();
    await erstes;
    expect(facade.filmeLaden()).toBe(true);
    expect(facade.filme()).toBeUndefined();

    antworte(neue);
    await zweites;
    expect(facade.filme()).toEqual(neue);
  });
});
