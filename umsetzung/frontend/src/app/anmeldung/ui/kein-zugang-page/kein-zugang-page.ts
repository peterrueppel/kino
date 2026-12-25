import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AnmeldungFacade } from '../../../shared/anmeldung/anmeldung.facade';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';

/** Erscheint unter der Adresse einer Seite, die zu einer anderen Rolle gehört. */
@Component({
  selector: 'app-kein-zugang-page',
  imports: [Kopfzeile, RouterLink],
  template: `
    <app-kopfzeile />
    <main>
      <div class="stoerung" role="alert">
        Diese Seite gehört nicht zu deinen Aufgaben.
        <a [routerLink]="anmeldung.einstieg()"
          >Zu „{{ anmeldung.seiten().at(0)?.titel ?? 'Wochenplan' }}“</a
        >
      </div>
    </main>
  `,
  styles: `
    main {
      padding: 1.5rem;
    }
    a {
      color: inherit;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KeinZugangPage {
  protected readonly anmeldung = inject(AnmeldungFacade);
}
