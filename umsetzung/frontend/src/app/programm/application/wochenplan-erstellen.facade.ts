import { inject, Injectable, signal } from '@angular/core';

import { leseProblemDetails } from '../../shared/problem-details';
import { FilmAuswahl, FilmId } from '../domain/film';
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

  private readonly _angelegterFilm = signal<FilmId | undefined>(undefined);

  private readonly _filme = signal<readonly FilmAuswahl[] | undefined>(undefined);
  private readonly _filmeLaden = signal(false);
  private readonly _filmeLadenGescheitert = signal(false);
  private letztesLaden = 0;

  /** laedt und fehler gehören zu FilmAnlegen. */
  readonly laedt = this._laedt.asReadonly();
  readonly fehler = this._fehler.asReadonly();
  /** Titel des zuletzt angelegten Films, für die Bestätigung. */
  readonly angelegterTitel = this._angelegterTitel.asReadonly();
  /** Kennung des zuletzt angelegten Films, für die Hervorhebung. Titel sind nicht eindeutig. */
  readonly angelegterFilm = this._angelegterFilm.asReadonly();

  /** Ergebnis von FilmeZurPlanungAnzeigen, undefined vor dem ersten Laden und nach einem Fehler. */
  readonly filme = this._filme.asReadonly();
  readonly filmeLaden = this._filmeLaden.asReadonly();
  readonly filmeLadenGescheitert = this._filmeLadenGescheitert.asReadonly();

  /** Liefert true, wenn der Film angelegt wurde. */
  async filmAnlegen(command: FilmAnlegen): Promise<boolean> {
    if (this._laedt()) {
      return false;
    }
    this._laedt.set(true);
    this._fehler.set(undefined);
    this._angelegterTitel.set(undefined);
    this._angelegterFilm.set(undefined);
    try {
      this._angelegterFilm.set(await this.port.filmAnlegen(command));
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

  /** Die bisherigen Filme bleiben beim Laden stehen. Es zählt nur das zuletzt begonnene Laden. */
  async ladeFilmeZurPlanungAnzeigen(): Promise<void> {
    const laden = ++this.letztesLaden;
    this._filmeLaden.set(true);
    this._filmeLadenGescheitert.set(false);
    let filme: readonly FilmAuswahl[] | undefined;
    try {
      filme = await this.port.filmeZurPlanungAnzeigen();
    } catch {
      filme = undefined;
    }
    if (laden !== this.letztesLaden) {
      return;
    }
    this._filme.set(filme);
    this._filmeLadenGescheitert.set(filme === undefined);
    this._filmeLaden.set(false);
  }

  fehlerVerwerfen(): void {
    this._fehler.set(undefined);
  }
}
