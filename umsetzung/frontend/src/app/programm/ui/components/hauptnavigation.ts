import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Hauptnavigation des Kinomanagers. „Wochenplanung“ kommt mit der Seite dazu. */
@Component({
  selector: 'app-hauptnavigation',
  imports: [MatButton, MatToolbar, RouterLink, RouterLinkActive],
  template: `
    <mat-toolbar>
      <span class="marke">Kino</span>
      <nav aria-label="Hauptnavigation">
        <a
          matButton
          routerLink="/programm/filme"
          routerLinkActive="aktiv"
          ariaCurrentWhenActive="page"
          >Filme</a
        >
      </nav>
    </mat-toolbar>
  `,
  styles: `
    mat-toolbar {
      gap: 1.5rem;
      background: var(--mat-sys-surface-container);
    }
    .marke {
      color: var(--mat-sys-primary);
      font: var(--mat-sys-title-large);
    }
    nav {
      display: flex;
      gap: 0.5rem;
    }
    a.aktiv {
      color: var(--mat-sys-on-secondary-container);
      background: var(--mat-sys-secondary-container);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hauptnavigation {}
