import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  output,
} from '@angular/core';

import {
  formatiereSitzplatz,
  istGleich,
  jeReihe,
  PlatzBelegung,
  Sitzplatz,
} from '../../domain/verkauf';

const ZUSTAND = { FREI: 'frei', RESERVIERT: 'reserviert', VERKAUFT: 'verkauft' } as const;

/** Belegungsplan mit der Leinwand oben. Freie Plätze lassen sich an- und abwählen. */
@Component({
  selector: 'app-platzauswahl',
  template: `
    <div class="saal">
      <p class="leinwand">Leinwand</p>
      @for (r of reihen(); track r.reihe) {
        <div class="reihe" role="group" [attr.aria-label]="'Reihe ' + r.reihe">
          <span aria-hidden="true">{{ r.reihe }}</span>
          @for (p of r.plaetze; track p.sitzplatz.nummer) {
            <button
              type="button"
              [class]="p.status.toLowerCase()"
              [disabled]="gesperrt() || p.status !== 'FREI'"
              [attr.aria-pressed]="istAusgewaehlt(p.sitzplatz)"
              [attr.aria-label]="beschriftung(p)"
              (click)="umschalten.emit(p.sitzplatz)"
            >
              {{ p.sitzplatz.nummer }}
            </button>
          }
        </div>
      }
    </div>
    <p class="legende">
      <span class="frei">frei</span> <span class="ausgewaehlt">ausgewählt</span>
      <span class="reserviert">reserviert</span> <span class="verkauft">verkauft</span>
    </p>
  `,
  styles: `
    .saal {
      width: fit-content;
      max-width: 100%;
      overflow-x: auto;
      padding: 0.25rem;
    }
    .leinwand {
      margin: 0 0 1.5rem 2.5rem;
      border-bottom: 4px solid var(--mat-sys-outline);
      color: var(--mat-sys-on-surface-variant);
      text-align: center;
    }
    .reihe {
      display: flex;
      gap: 0.25rem;
      align-items: center;
      margin-bottom: 0.25rem;

      > span {
        flex: 0 0 2rem;
        text-align: right;
        padding-right: 0.25rem;
      }
    }
    button {
      flex: 0 0 2.75rem;
      height: 2.75rem;
      font: var(--mat-sys-label-large);
      cursor: pointer;
    }
    button,
    .legende > span {
      border: 1px solid var(--mat-sys-outline);
      border-radius: var(--mat-sys-corner-small);
      color: var(--mat-sys-on-surface);
      background: var(--mat-sys-surface-container-lowest);
    }
    .legende {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    :is(button, .legende > span).reserviert {
      border-style: dashed;
      background: var(--mat-sys-surface-container-high);
    }
    :is(button, .legende > span).verkauft {
      color: var(--mat-sys-surface);
      background: var(--mat-sys-outline);
      text-decoration: line-through;
    }
    [aria-pressed='true'],
    .legende > .ausgewaehlt {
      color: var(--mat-sys-on-primary);
      background: var(--mat-sys-primary);
    }
    button:disabled {
      cursor: not-allowed;
    }
    .legende > span {
      padding: 0.125rem 0.5rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Platzauswahl {
  readonly plaetze = input.required<readonly PlatzBelegung[]>();
  readonly auswahl = input.required<readonly Sitzplatz[]>();
  readonly gesperrt = input(false);
  readonly umschalten = output<Sitzplatz>();

  protected readonly reihen = computed(() => jeReihe(this.plaetze()));

  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /** Rückt die ausgewählten Plätze ins Bild. Auf dem Handy ist nur ein Teil der Reihe zu sehen. */
  zeigeAuswahl(): void {
    afterNextRender(
      {
        write: () => {
          const plaetze = this.element.querySelectorAll('[aria-pressed=true]');
          const mitte = plaetze.item(Math.floor(plaetze.length / 2));
          mitte?.scrollIntoView({ block: 'nearest', inline: 'center' });
        },
      },
      { injector: this.injector },
    );
  }

  protected istAusgewaehlt(platz: Sitzplatz): boolean {
    return this.auswahl().some((p) => istGleich(p, platz));
  }

  protected beschriftung(p: PlatzBelegung): string {
    return `${formatiereSitzplatz(p.sitzplatz)}, ${ZUSTAND[p.status]}`;
  }
}
