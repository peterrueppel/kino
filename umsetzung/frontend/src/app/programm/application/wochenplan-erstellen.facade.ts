import { inject, Injectable, signal } from '@angular/core';

import { leseProblemDetails } from '../../shared/problem-details';
import { Abfrage, Vorgang } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import { FilmAuswahl, FilmId, Filmplakat, Werbespot } from '../domain/film';
import { PlanungsAnsicht, SaalAuswahl, VorstellungId, WochenplanId } from '../domain/wochenplan';
import {
  FilmAnlegen,
  FilmKorrigieren,
  VorstellungPlanen,
  WochenplanErstellenPort,
} from './wochenplan-erstellen.port';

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

  /** FilmKorrigieren, VerleihvorgabeErfassen, WerbungZuordnen und FilmplakatZuordnen. */
  readonly filmBearbeiten = new Vorgang();
  /** Alle Änderungen am Wochenplan. */
  readonly planAendern = new Vorgang();
  readonly planung = new Abfrage<PlanungsAnsicht>();
  readonly saele = new Abfrage<readonly SaalAuswahl[]>();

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

  /** Die Bestätigung des Anlegens gilt nach einer anderen Änderung nicht mehr. */
  bestaetigungVerwerfen(): void {
    this._angelegterTitel.set(undefined);
    this._angelegterFilm.set(undefined);
  }

  // Die folgenden Commands liefern true oder die neue Kennung, wenn sie gelungen sind.

  async filmKorrigieren(filmId: FilmId, command: FilmKorrigieren): Promise<boolean> {
    return !!(await this.filmBearbeiten.ausfuehren(() =>
      this.port.filmKorrigieren(filmId, command),
    ));
  }

  async verleihvorgabeErfassen(filmId: FilmId, vorgabe: string): Promise<boolean> {
    return !!(await this.filmBearbeiten.ausfuehren(() =>
      this.port.verleihvorgabeErfassen(filmId, vorgabe),
    ));
  }

  async werbungZuordnen(filmId: FilmId, werbung: readonly Werbespot[]): Promise<boolean> {
    return !!(await this.filmBearbeiten.ausfuehren(() =>
      this.port.werbungZuordnen(filmId, werbung),
    ));
  }

  async filmplakatZuordnen(filmId: FilmId, filmplakat?: Filmplakat): Promise<boolean> {
    return !!(await this.filmBearbeiten.ausfuehren(() =>
      this.port.filmplakatZuordnen(filmId, filmplakat),
    ));
  }

  ladeWochenplanungAnzeigen(tag: Tag): Promise<void> {
    return this.planung.laden(() => this.port.wochenplanungAnzeigen(tag));
  }

  ladeSaeleZurPlanungAnzeigen(tag: Tag): Promise<void> {
    return this.saele.laden(() => this.port.saeleZurPlanungAnzeigen(tag));
  }

  async wochenplanAnlegen(ersterTag: Tag): Promise<boolean> {
    return !!(await this.planAendern.ausfuehren(() => this.port.wochenplanAnlegen(ersterTag)));
  }

  async vorstellungPlanen(
    wochenplanId: WochenplanId,
    command: VorstellungPlanen,
  ): Promise<VorstellungId | undefined> {
    return (
      await this.planAendern.ausfuehren(() => this.port.vorstellungPlanen(wochenplanId, command))
    )?.wert;
  }

  async zusatzvorstellungPlanen(
    wochenplanId: WochenplanId,
    command: VorstellungPlanen,
  ): Promise<VorstellungId | undefined> {
    return (
      await this.planAendern.ausfuehren(() =>
        this.port.zusatzvorstellungPlanen(wochenplanId, command),
      )
    )?.wert;
  }

  async vorstellungEntfernen(
    wochenplanId: WochenplanId,
    vorstellungId: VorstellungId,
  ): Promise<boolean> {
    return !!(await this.planAendern.ausfuehren(() =>
      this.port.vorstellungEntfernen(wochenplanId, vorstellungId),
    ));
  }

  async vorstellungAbsetzen(
    wochenplanId: WochenplanId,
    vorstellungId: VorstellungId,
  ): Promise<boolean> {
    return !!(await this.planAendern.ausfuehren(() =>
      this.port.vorstellungAbsetzen(wochenplanId, vorstellungId),
    ));
  }

  async wochenplanFreigeben(wochenplanId: WochenplanId): Promise<boolean> {
    return !!(await this.planAendern.ausfuehren(() => this.port.wochenplanFreigeben(wochenplanId)));
  }
}
