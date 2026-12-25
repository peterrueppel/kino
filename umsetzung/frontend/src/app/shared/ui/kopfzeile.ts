import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { IsActiveMatchOptions, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AnmeldungFacade } from '../anmeldung/anmeldung.facade';
import { ROLLENNAMEN } from '../anmeldung/personalseiten';
import { Dialog } from './dialog';

const FUER_KINOBESUCHER = [
  { titel: 'Wochenplan', pfad: '/programm/wochenplan' },
  { titel: 'Meine Kinokarten', pfad: '/kartenverkauf/kinokarten' },
];

/**
 * Das Personal sieht die Seiten der eigenen Rollen. Von den Seiten für Kinobesucher führt kein Weg dorthin, auch nicht
 * zur Anmeldung.
 */
@Component({
  selector: 'app-kopfzeile',
  imports: [Dialog, MatButton, RouterLink, RouterLinkActive],
  template: `
    <header>
      <div class="oben">
        <span class="marke">Kino</span>
        @if (bereich() === 'personal' && anmeldung.angemeldet()) {
          <button
            matButton
            type="button"
            class="benutzer"
            aria-haspopup="dialog"
            [attr.aria-label]="anmeldung.benutzername() + ', Angaben zur Anmeldung'"
            (click)="angaben.oeffnen()"
          >
            {{ anmeldung.benutzername() }}
          </button>
          <button
            matButton="outlined"
            type="button"
            [disabled]="anmeldung.abmelden.laedt()"
            (click)="abmelden()"
          >
            Abmelden
          </button>
          <app-dialog #angaben [titel]="'Angemeldet als ' + anmeldung.benutzername()">
            <p>{{ rollennamen().length === 1 ? 'Deine Rolle' : 'Deine Rollen' }}</p>
            <ul>
              @for (name of rollennamen(); track name) {
                <li>{{ name }}</li>
              }
            </ul>
            <button matButton="outlined" type="button" (click)="angaben.schliessen()">
              Schließen
            </button>
          </app-dialog>
        }
      </div>
      @if (anmeldung.abmelden.fehler()) {
        <p class="fehler" role="alert">Abmelden hat nicht geklappt. Versuche es noch einmal.</p>
      }
      <nav aria-label="Hauptnavigation">
        @for (seite of seiten(); track seite.pfad) {
          <a
            [routerLink]="seite.pfad"
            routerLinkActive="aktiv"
            [routerLinkActiveOptions]="genauDieseSeite"
            ariaCurrentWhenActive="page"
            >{{ seite.titel }}</a
          >
        }
      </nav>
    </header>
  `,
  styles: `
    header {
      background: var(--mat-sys-surface-container);
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }
    .oben {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-height: 3.75rem;
      padding: 0.5rem 1rem;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }
    .marke {
      margin-right: auto;
      color: var(--mat-sys-primary);
      font: var(--mat-sys-title-large);
      font-weight: 700;
    }
    .benutzer {
      display: block;
      max-width: 14rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-decoration: underline;
      text-underline-offset: 0.25rem;
    }
    app-dialog {
      --dialogbreite: 22rem;
      overflow-wrap: anywhere;

      p {
        margin: 0;
        font: var(--mat-sys-title-medium);
      }
      ul {
        margin: 0.25rem 0 1.5rem;
        padding-left: 1.25rem;
      }
    }
    .fehler {
      margin: 0;
      padding: 0.5rem 1rem;
      color: var(--mat-sys-on-error-container);
      background: var(--mat-sys-error-container);
      font: var(--mat-sys-body-medium);
      text-align: right;
    }
    nav {
      display: grid;
      grid-template-columns: repeat(auto-fill, 14rem);
      gap: 0.5rem;
      /* Höchstens fünf Kacheln je Zeile */
      box-sizing: border-box;
      max-width: 74rem;
      padding: 0.75rem 1rem;
    }
    a {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 3rem;
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-small);
      color: var(--mat-sys-on-surface);
      background: var(--mat-sys-surface-container-lowest);
      font: var(--mat-sys-label-large);
      font-size: 1rem;
      line-height: 1.2;
      text-align: center;
      text-decoration: none;

      &:hover {
        border-color: var(--mat-sys-on-surface);
      }
      &:focus-visible {
        outline: 3px solid var(--mat-sys-primary);
        outline-offset: 2px;
      }
      &.aktiv {
        border-color: var(--mat-sys-primary);
        color: var(--mat-sys-on-primary);
        background: var(--mat-sys-primary);
        font-weight: 700;
      }
    }
    @media (max-width: 40rem) {
      nav {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      a {
        padding-inline: 0.25rem;
        font-size: 0.875rem;
      }
    }
    @media print {
      :host {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Kopfzeile {
  readonly bereich = input<'personal' | 'kinobesucher'>('personal');
  /** Ohne Unterseiten, aber gleich mit welchem Tag in der Adresse. */
  protected readonly genauDieseSeite: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };
  protected readonly anmeldung = inject(AnmeldungFacade);
  private readonly router = inject(Router);
  protected readonly seiten = computed(() =>
    this.bereich() === 'kinobesucher' ? FUER_KINOBESUCHER : this.anmeldung.seiten(),
  );
  protected readonly rollennamen = computed(() =>
    this.anmeldung.rollen().map((rolle) => ROLLENNAMEN[rolle]),
  );

  protected async abmelden(): Promise<void> {
    if (await this.anmeldung.meldeAb()) {
      await this.router.navigateByUrl('/anmelden');
    }
  }
}
