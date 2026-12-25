import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Stufe für die farbliche Darstellung der Auslastung. */
type Auslastungsstufe = 'unverkauft' | 'frei' | 'voll' | 'ausgebucht';

function auslastungsstufe(prozent: number): Auslastungsstufe {
  if (prozent <= 0) {
    return 'unverkauft';
  }
  if (prozent < 75) {
    return 'frei';
  }
  return prozent < 100 ? 'voll' : 'ausgebucht';
}

/** Auslastung als Prozentzahl mit farbigem Balken. Die Farbe wiederholt nur, was die Zahl sagt. */
@Component({
  selector: 'app-auslastung-balken',
  template: `
    <span class="balken" [class]="stufe()" aria-hidden="true">
      <span [style.width.%]="prozent()"></span>
    </span>
    <span class="prozent">{{ prozent() }} %</span>
  `,
  styles: `
    :host {
      display: flex;
      gap: 0.625rem;
      align-items: center;
      white-space: nowrap;
    }
    .balken {
      flex: none;
      width: 7.5rem;
      height: 1.125rem;
      overflow: hidden;
      border: 3px solid var(--farbe);
      border-radius: 0.5625rem;
      forced-color-adjust: none;

      > span {
        display: block;
        height: 100%;
        background: var(--farbe);
      }
    }
    .unverkauft {
      --farbe: #1565c0;
    }
    .frei {
      --farbe: #2e7d32;
    }
    .voll {
      --farbe: #e07000;
    }
    .ausgebucht {
      --farbe: #b3261e;
    }
    .prozent {
      min-width: 3.25rem;
      font-variant-numeric: tabular-nums;
      font-weight: 600;
      text-align: right;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuslastungBalken {
  readonly prozent = input.required<number>();
  protected readonly stufe = computed(() => auslastungsstufe(this.prozent()));
}
