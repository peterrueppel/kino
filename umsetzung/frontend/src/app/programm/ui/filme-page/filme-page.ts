import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';

import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { WochenplanErstellenFacade } from '../../application/wochenplan-erstellen.facade';
import { FilmAnlegen } from '../../application/wochenplan-erstellen.port';
import { FilmAuswahl, FilmId } from '../../domain/film';
import { FilmAnlegenForm } from '../components/film-anlegen-form';
import { FilmBearbeitenDialog } from '../components/film-bearbeiten-dialog';
import { Filmliste } from '../components/filmliste';

import { FEHLERTEXTE } from '../fehlertexte';

@Component({
  selector: 'app-filme-page',
  imports: [
    FilmAnlegenForm,
    FilmBearbeitenDialog,
    Filmliste,
    Kopfzeile,
    MatButton,
    MatIcon,
    MatProgressBar,
  ],
  providers: [WochenplanErstellenFacade],
  template: `
    <app-kopfzeile />
    <main>
      <div class="kopf">
        <h1 #ueberschrift tabindex="-1">Filme</h1>
        <button #neuerFilm matButton="filled" type="button" (click)="neuenFilmBeginnen()">
          <mat-icon>
            <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z" /></svg>
          </mat-icon>
          Neuer Film
        </button>
      </div>
      <!-- bleibt immer im Dokument, damit Screenreader die Bestätigung ankündigen -->
      <div role="status">
        @if (facade.angelegterTitel(); as titel) {
          <p class="meldung">Film „{{ titel }}“ wurde angelegt.</p>
        } @else if (geaendert()) {
          <p class="meldung">{{ geaendert() }}</p>
        }
      </div>
      <!-- bleibt immer im Dokument, damit Screenreader das Laden ankündigen -->
      <div aria-live="polite">
        @if (facade.filmeLaden()) {
          <p>Filme werden geladen …</p>
          <mat-progress-bar mode="indeterminate" aria-hidden="true" />
        }
      </div>
      @if (facade.filmeLadenGescheitert()) {
        <div class="stoerung" role="alert">
          <p>{{ texte.filmeLadenGescheitert }}</p>
          <button matButton="outlined" type="button" (click)="erneutLaden()">
            Erneut versuchen
          </button>
        </div>
      }
      @if (facade.filme(); as filme) {
        @if (filme.length > 0) {
          <app-filmliste
            [filme]="filme"
            [hervorgehoben]="facade.angelegterFilm() ?? geaenderterFilm()"
            (bearbeiten)="bearbeiten($event)"
          />
        } @else if (!facade.filmeLaden()) {
          <p class="leer">Noch keine Filme angelegt. Mit „Neuer Film“ legst du den ersten an.</p>
        }
      }
      <app-film-anlegen-form
        [laedt]="facade.laedt()"
        [fehler]="facade.fehler()"
        (abgesendet)="facade.fehlerVerwerfen()"
        (filmAnlegen)="filmAnlegen($event)"
        (geschlossen)="fokusZurueck()"
      />
      <app-film-bearbeiten-dialog
        [laedt]="facade.filmBearbeiten.laedt()"
        [fehler]="facade.filmBearbeiten.fehler()"
        (abgesendet)="facade.filmBearbeiten.fehlerVerwerfen()"
        (korrigieren)="
          aendern((id) => facade.filmKorrigieren(id, $event), 'Die Angaben sind gespeichert.')
        "
        (filmplakatZuordnen)="
          aendern((id) => facade.filmplakatZuordnen(id, $event), 'Das Filmplakat ist gespeichert.')
        "
        (verleihvorgabeErfassen)="
          aendern(
            (id) => facade.verleihvorgabeErfassen(id, $event),
            'Die Verleihvorgabe ist ergänzt.'
          )
        "
        (werbungZuordnen)="
          aendern((id) => facade.werbungZuordnen(id, $event), 'Die Werbung ist gespeichert.')
        "
      />
    </main>
  `,
  styles: `
    main {
      padding: 1.5rem;
    }
    .kopf {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    h1 {
      margin: 0;
      font: var(--mat-sys-headline-medium);
    }
    mat-progress-bar {
      margin-bottom: 1rem;
    }
    .meldung {
      margin: 0 0 1rem;
      padding: 1rem;
      border-radius: var(--mat-sys-corner-medium);
      color: var(--mat-sys-on-primary-container);
      background: var(--mat-sys-primary-container);
    }
    .leer {
      padding: 3rem 1.5rem;
      border: 1px dashed var(--mat-sys-outline);
      border-radius: var(--mat-sys-corner-medium);
      color: var(--mat-sys-on-surface-variant);
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmePage {
  protected readonly facade = inject(WochenplanErstellenFacade);
  protected readonly texte = FEHLERTEXTE;

  protected readonly geaendert = signal('');
  protected readonly geaenderterFilm = signal<FilmId | undefined>(undefined);
  private bearbeiteterFilm?: FilmId;
  private readonly bearbeitenDialog = viewChild.required(FilmBearbeitenDialog);
  private readonly form = viewChild.required(FilmAnlegenForm);
  private readonly neuerFilm = viewChild.required<MatButton, ElementRef<HTMLButtonElement>>(
    'neuerFilm',
    { read: ElementRef },
  );
  private readonly ueberschrift = viewChild.required<ElementRef<HTMLElement>>('ueberschrift');

  constructor() {
    // Erst nach dem Zeichnen, damit die Ansage auf einen schon vorhandenen Bereich trifft.
    afterNextRender(() => void this.facade.ladeFilmeZurPlanungAnzeigen());
  }

  protected neuenFilmBeginnen(): void {
    this.facade.fehlerVerwerfen();
    this.geaendert.set('');
    this.geaenderterFilm.set(undefined);
    this.form().oeffnen();
  }

  protected async filmAnlegen(command: FilmAnlegen): Promise<void> {
    if (await this.facade.filmAnlegen(command)) {
      this.form().schliessen();
      void this.facade.ladeFilmeZurPlanungAnzeigen();
    }
  }

  protected bearbeiten(film: FilmAuswahl): void {
    this.facade.filmBearbeiten.fehlerVerwerfen();
    this.bearbeiteterFilm = film.filmId;
    this.bearbeitenDialog().oeffnen(film);
  }

  protected async aendern(
    command: (id: FilmId) => Promise<boolean>,
    meldung: string,
  ): Promise<void> {
    if (this.bearbeiteterFilm && (await command(this.bearbeiteterFilm))) {
      this.bearbeitenDialog().schliessen();
      this.facade.bestaetigungVerwerfen();
      this.geaendert.set(meldung);
      this.geaenderterFilm.set(this.bearbeiteterFilm);
      void this.facade.ladeFilmeZurPlanungAnzeigen();
    }
  }

  protected erneutLaden(): void {
    // Der Knopf verschwindet beim Laden, der Fokus soll dabei nicht verloren gehen.
    this.ueberschrift().nativeElement.focus();
    void this.facade.ladeFilmeZurPlanungAnzeigen();
  }

  protected fokusZurueck(): void {
    this.neuerFilm().nativeElement.focus();
  }
}
