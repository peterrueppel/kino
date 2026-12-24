import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';

import { WochenplanErstellenFacade } from '../../application/wochenplan-erstellen.facade';
import { FilmAnlegen } from '../../application/wochenplan-erstellen.port';
import { FilmAnlegenForm } from '../components/film-anlegen-form';
import { Hauptnavigation } from '../components/hauptnavigation';

@Component({
  selector: 'app-filme-page',
  imports: [FilmAnlegenForm, Hauptnavigation],
  providers: [WochenplanErstellenFacade],
  template: `
    <app-hauptnavigation />
    <main>
      <div class="kopf">
        <h1>Filme</h1>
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmePage {
  protected readonly facade = inject(WochenplanErstellenFacade);

  private readonly form = viewChild.required(FilmAnlegenForm);
  private readonly neuerFilm = viewChild.required<ElementRef<HTMLButtonElement>>('neuerFilm');

  protected neuenFilmBeginnen(): void {
    this.facade.fehlerVerwerfen();
    this.form().oeffnen();
  }

  protected async filmAnlegen(command: FilmAnlegen): Promise<void> {
    if (await this.facade.filmAnlegen(command)) {
      this.form().schliessen();
    }
  }

  protected fokusZurueck(): void {
    this.neuerFilm().nativeElement.focus();
  }
}
