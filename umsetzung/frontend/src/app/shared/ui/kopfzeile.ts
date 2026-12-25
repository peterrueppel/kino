import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive } from '@angular/router';

const SEITEN = {
  personal: [
    ['Wochenplanung', '/programm/wochenplanung'],
    ['Filme', '/programm/filme'],
    ['Säle', '/saalverwaltung/saele'],
    ['Kasse', '/programm/kasse'],
    ['Ablaufpläne', '/saalbetrieb/ablaufplaene'],
    ['Einlass', '/saalbetrieb/einlass'],
    ['Auslastung', '/abrechnung/auslastung'],
    ['Wochenabrechnung', '/abrechnung/wochenabrechnung'],
  ],
  kasse: [
    ['Kasse', '/programm/kasse'],
    ['Kinokarten zurücknehmen', '/kartenverkauf/kasse/kinokarten'],
  ],
  kinobesucher: [
    ['Wochenplan', '/programm/wochenplan'],
    ['Meine Kinokarten', '/kartenverkauf/kinokarten'],
  ],
} as const;

/** Navigation je Bereich. Von den Seiten für Kinobesucher führt kein Weg in die des Personals. */
@Component({
  selector: 'app-kopfzeile',
  imports: [MatButton, MatToolbar, RouterLink, RouterLinkActive],
  template: `
    <mat-toolbar>
      <span class="marke">Kino</span>
      <nav aria-label="Hauptnavigation">
        @for (seite of seiten(); track seite[1]) {
          <a
            matButton
            [routerLink]="seite[1]"
            routerLinkActive="aktiv"
            ariaCurrentWhenActive="page"
            >{{ seite[0] }}</a
          >
        }
      </nav>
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
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    a.aktiv {
      color: var(--mat-sys-on-secondary-container);
      background: var(--mat-sys-secondary-container);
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
  readonly bereich = input<keyof typeof SEITEN>('personal');
  protected readonly seiten = computed(() => SEITEN[this.bereich()]);
}
