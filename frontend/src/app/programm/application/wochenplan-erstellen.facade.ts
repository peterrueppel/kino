import { inject, Injectable, signal } from '@angular/core';

import { leseProblemDetails } from '../../shared/problem-details';
import { FilmAnlegen, WochenplanErstellenPort } from './wochenplan-erstellen.port';

export type FilmAnlegenFehler = 'FilmtitelFehlt' | 'UngueltigeLaufzeit' | 'technisch';

const FACHLICHE_FEHLER: Readonly<Record<string, FilmAnlegenFehler>> = {
  'urn:problem:programm:filmtitel-fehlt': 'FilmtitelFehlt',
  'urn:problem:programm:ungueltige-laufzeit': 'UngueltigeLaufzeit',
};

@Injectable()
export class WochenplanErstellenFacade {
  private readonly port = inject(WochenplanErstellenPort);

  private readonly _laedt = signal(false);
  private readonly _fehler = signal<FilmAnlegenFehler | undefined>(undefined);
  private readonly _angelegterTitel = signal<string | undefined>(undefined);

  readonly laedt = this._laedt.asReadonly();
  readonly fehler = this._fehler.asReadonly();
  /** Titel des zuletzt angelegten Films, für die Bestätigung. */
  readonly angelegterTitel = this._angelegterTitel.asReadonly();

  /** Liefert true, wenn der Film angelegt wurde. */
  async filmAnlegen(command: FilmAnlegen): Promise<boolean> {
    if (this._laedt()) {
      return false;
    }
    this._laedt.set(true);
    this._fehler.set(undefined);
    this._angelegterTitel.set(undefined);
    try {
      await this.port.filmAnlegen(command);
      this._angelegterTitel.set(command.titel);
      return true;
    } catch (fehler) {
      const type = leseProblemDetails(fehler)?.type ?? '';
      this._fehler.set(FACHLICHE_FEHLER[type] ?? 'technisch');
      return false;
    } finally {
      this._laedt.set(false);
    }
  }

  fehlerVerwerfen(): void {
    this._fehler.set(undefined);
  }
}
