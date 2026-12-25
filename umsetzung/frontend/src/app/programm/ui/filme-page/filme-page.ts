import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';

import { WochenplanErstellenFacade } from '../../application/wochenplan-erstellen.facade';
import { FilmAnlegen } from '../../application/wochenplan-erstellen.port';
import { FilmAnlegenForm } from '../components/film-anlegen-form';
import { Filmliste } from '../components/filmliste';
import { Hauptnavigation } from '../components/hauptnavigation';
import { FEHLERTEXTE } from '../fehlertexte';

@Component({
  selector: 'app-filme-page',
  imports: [FilmAnlegenForm, Filmliste, Hauptnavigation],
  providers: [WochenplanErstellenFacade],
  template: `
    <app-hauptnavigation />
    <main>
      <div class="kopf">
        <h1 #ueberschrift tabindex="-1">Filme</h1>
        <button #neuerFilm type="button" class="haupt" (click)="neuenFilmBeginnen()">
          Neuer Film
        </button>
      </div>
      <!-- bleibt immer im Dokument, damit Screenreader die Bestätigung ankündigen -->
      <div role="status">
        @if (facade.angelegterTitel(); as titel) {
          <p class="meldung">Film „{{ titel }}“ wurde angelegt.</p>
        }
      </div>
      <!-- bleibt immer im Dokument, damit Screenreader das Laden ankündigen -->
      <div aria-live="polite">
        @if (facade.filmeLaden()) {
          <p>Filme werden geladen …</p>
        }
      </div>
      @if (facade.filmeLadenGescheitert()) {
        <div class="stoerung" role="alert">
          <p>{{ texte.filmeLadenGescheitert }}</p>
          <button type="button" (click)="erneutLaden()">Erneut versuchen</button>
        </div>
      }
      @if (facade.filme(); as filme) {
        @if (filme.length > 0) {
          <app-filmliste [filme]="filme" [angelegterFilm]="facade.angelegterFilm()" />
        } @else if (!facade.filmeLaden()) {
          <p>Noch keine Filme angelegt. Mit „Neuer Film“ legst du den ersten an.</p>
        }
      }
      <app-film-anlegen-form
        [laedt]="facade.laedt()"
        [fehler]="facade.fehler()"
        (abgesendet)="facade.fehlerVerwerfen()"
        (filmAnlegen)="filmAnlegen($event)"
        (geschlossen)="fokusZurueck()"
      />
    </main>
  `,
  styles: `
    main {
      padding: 1rem;
    }
    .kopf {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
      justify-content: space-between;
    }
    .meldung {
      padding: 0.75rem;
      border-left: 6px solid #1d6b1d;
      background: #eef8ee;
    }
    .stoerung {
      padding: 0.75rem;
      border-left: 6px solid #a40000;
      background: #fdeeee;
    }
    .stoerung p {
      margin: 0 0 0.75rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmePage {
  protected readonly facade = inject(WochenplanErstellenFacade);
  protected readonly texte = FEHLERTEXTE;

  private readonly form = viewChild.required(FilmAnlegenForm);
  private readonly neuerFilm = viewChild.required<ElementRef<HTMLButtonElement>>('neuerFilm');
  private readonly ueberschrift = viewChild.required<ElementRef<HTMLElement>>('ueberschrift');

  constructor() {
    // Erst nach dem Zeichnen, damit die Ansage auf einen schon vorhandenen Bereich trifft.
    afterNextRender(() => void this.facade.ladeFilmeZurPlanungAnzeigen());
  }

  protected neuenFilmBeginnen(): void {
    this.facade.fehlerVerwerfen();
    this.form().oeffnen();
  }

  protected async filmAnlegen(command: FilmAnlegen): Promise<void> {
    if (await this.facade.filmAnlegen(command)) {
      this.form().schliessen();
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
