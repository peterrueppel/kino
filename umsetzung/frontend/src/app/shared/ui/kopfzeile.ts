import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatToolbar } from '@angular/material/toolbar';
import { IsActiveMatchOptions, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AnmeldungFacade } from '../anmeldung/anmeldung.facade';
import { ROLLENNAMEN } from '../anmeldung/personalseiten';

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
  imports: [MatButton, MatToolbar, RouterLink, RouterLinkActive],
  template: `
    <mat-toolbar>
      <span class="marke">Kino</span>
      <nav aria-label="Hauptnavigation">
        @for (seite of seiten(); track seite.pfad) {
          <a
            matButton
            [routerLink]="seite.pfad"
            routerLinkActive="aktiv"
            [routerLinkActiveOptions]="genauDieseSeite"
            ariaCurrentWhenActive="page"
            >{{ seite.titel }}</a
          >
        }
      </nav>
      @if (bereich() === 'personal' && anmeldung.angemeldet()) {
        <span class="wer">{{ rollennamen() }}</span>
        <button
          matButton="outlined"
          type="button"
          [disabled]="anmeldung.abmelden.laedt()"
          (click)="abmelden()"
        >
          Abmelden
        </button>
      }
      @if (anmeldung.abmelden.fehler()) {
        <span class="fehler" role="alert"
          >Abmelden hat nicht geklappt. Versuche es noch einmal.</span
        >
      }
    </mat-toolbar>
  `,
  styles: `
    mat-toolbar {
      gap: 0.5rem 1.5rem;
      flex-wrap: wrap;
      height: auto;
      min-height: 4rem;
      padding-block: 0.5rem;
      background: var(--mat-sys-surface-container);
    }
    .marke {
      color: var(--mat-sys-primary);
      font: var(--mat-sys-title-large);
    }
    nav {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    a.aktiv {
      color: var(--mat-sys-on-secondary-container);
      background: var(--mat-sys-secondary-container);
    }
    .wer,
    .fehler {
      font: var(--mat-sys-body-medium);
    }
    .fehler {
      color: var(--mat-sys-error);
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
    this.anmeldung
      .rollen()
      .map((rolle) => ROLLENNAMEN[rolle])
      .join(', '),
  );

  protected async abmelden(): Promise<void> {
    if (await this.anmeldung.meldeAb()) {
      await this.router.navigateByUrl('/anmelden');
    }
  }
}
