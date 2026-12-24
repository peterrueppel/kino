import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Hauptnavigation des Kinomanagers. „Wochenplanung“ kommt mit der Seite dazu. */
@Component({
  selector: 'app-hauptnavigation',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav aria-label="Hauptnavigation">
      <a routerLink="/programm/filme" routerLinkActive="aktiv" ariaCurrentWhenActive="page"
        >Filme</a
      >
    </nav>
  `,
  styles: `
    nav {
      display: flex;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      border-bottom: 1px solid #999;
    }
    a {
      display: flex;
      align-items: center;
      min-width: 44px;
      min-height: 44px;
      padding: 0 0.875rem;
      color: #1a1a1a;
      text-decoration: none;
    }
    a.aktiv {
      font-weight: 700;
      border-bottom: 3px solid #1a1a1a;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hauptnavigation {}
