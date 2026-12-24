import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { FilmId } from '../domain/film';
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
  const port = { filmAnlegen: vi.fn<WochenplanErstellenPort['filmAnlegen']>() };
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
  });
});
