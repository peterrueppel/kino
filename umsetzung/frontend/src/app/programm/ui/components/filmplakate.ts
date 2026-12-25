import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { formatiereAltersfreigabe } from '../../domain/film';
import { FilmImWochenplan } from '../../domain/wochenplan';
import { FilmplakatBild } from './filmplakat-bild';

/** Filmplakate der Kinowoche, jeder Film einmal. */
@Component({
  selector: 'app-filmplakate',
  imports: [FilmplakatBild],
  template: `
    <h2 id="filmplakate">Filme dieser Kinowoche</h2>
    <ul aria-labelledby="filmplakate">
      @for (film of filme(); track $index) {
        <li>
          <app-filmplakat-bild [titel]="film.titel" [filmplakat]="film.filmplakat" />
          <p class="titel">{{ film.titel }}</p>
          @if (film.altersfreigabe; as freigabe) {
            <p class="freigabe">{{ altersfreigabe(freigabe) }}</p>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
      gap: 1.5rem 1rem;
      max-width: 75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    p {
      margin: 0.5rem 0 0;
      overflow-wrap: anywhere;
      hyphens: auto;
    }
    .titel {
      font: var(--mat-sys-title-medium);
    }
    .freigabe {
      margin-top: 0.125rem;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-body-small);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Filmplakate {
  readonly filme = input.required<readonly FilmImWochenplan[]>();
  protected readonly altersfreigabe = formatiereAltersfreigabe;
}
