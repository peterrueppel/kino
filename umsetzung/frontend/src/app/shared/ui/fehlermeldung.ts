import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';

import { Fehlerart } from '../vorgang';

/** Zeigt den Text zu einer Fehlerart, bei Bedarf mit „Erneut versuchen“. */
@Component({
  selector: 'app-fehlermeldung',
  imports: [MatButton],
  template: `
    @if (text(); as text) {
      <div class="stoerung" role="alert">
        <p>{{ text }}</p>
        @if (wiederholbar()) {
          <button matButton="outlined" type="button" (click)="erneut.emit()">
            Erneut versuchen
          </button>
        }
      </div>
    }
  `,
  styles: `
    .stoerung {
      margin-bottom: 1rem;
    }
    p:last-child {
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Fehlermeldung {
  readonly fehler = input<Fehlerart | undefined>();
  readonly texte = input.required<Readonly<Record<string, string>>>();
  readonly wiederholbar = input(false);
  readonly erneut = output<void>();

  protected readonly text = computed(() => {
    const fehler = this.fehler();
    return fehler && (this.texte()[fehler] ?? this.texte()['technisch']);
  });
}
