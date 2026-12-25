import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

import { Filmplakat } from '../../domain/film';

/** Filmplakat im Hochformat. Fehlt es oder lädt es nicht, steht dort eine Fläche mit dem Titel. */
@Component({
  selector: 'app-filmplakat-bild',
  template: `
    @if (bild(); as adresse) {
      <!-- Der fremde Anbieter erfährt nicht, von welcher Seite der Aufruf kommt. -->
      <img
        [alt]="dekorativ() ? '' : 'Filmplakat zu ' + titel()"
        [src]="adresse"
        loading="lazy"
        referrerpolicy="no-referrer"
        (error)="gescheitert.set(true)"
      />
    } @else {
      <span class="ersatz" aria-hidden="true">{{ dekorativ() ? '' : titel() }}</span>
    }
  `,
  styles: `
    :host {
      display: block;
      overflow: hidden;
      aspect-ratio: 2 / 3;
      border-radius: var(--mat-sys-corner-small);
      background: var(--mat-sys-surface-container-high);
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .ersatz {
      display: grid;
      height: 100%;
      padding: 0.5rem;
      place-items: center;
      overflow-wrap: anywhere;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-title-medium);
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmplakatBild {
  readonly titel = input.required<string>();
  readonly filmplakat = input<Filmplakat | undefined>();
  /** Der Titel steht direkt daneben, Screenreader sollen ihn nicht doppelt vorlesen. */
  readonly dekorativ = input(false);

  /** Gilt nur für das aktuelle Filmplakat. */
  protected readonly gescheitert = linkedSignal({
    source: this.filmplakat,
    computation: () => false,
  });
  protected readonly bild = computed(() =>
    this.gescheitert() ? undefined : this.filmplakat()?.adresse,
  );
}
