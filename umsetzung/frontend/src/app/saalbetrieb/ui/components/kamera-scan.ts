import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';

import { EinlassKontrollierenFacade } from '../../application/einlass-kontrollieren.facade';
import { KameraEinlassFacade } from '../../application/kamera-einlass.facade';
import { EINLASS_FEHLER } from '../fehlertexte';

/** Kamerabild mit dem Ergebnis darüber, siehe konzeption/ux/saalbetrieb/kinokarte-entwerten.html. */
@Component({
  selector: 'app-kamera-scan',
  imports: [MatButton],
  template: `
    <div class="leiste">
      <h1>{{ vorstellung() }}</h1>
      <button matButton="outlined" type="button" (click)="einlass.beenden()">Beenden</button>
    </div>
    <div #flaeche class="kamera" role="group" aria-label="Kamera" tabindex="-1">
      <video
        #bild
        autoplay
        playsinline
        [muted]="true"
        [srcObject]="einlass.kamera()?.aufnahme ?? null"
      ></video>
      <div class="rahmen">
        @if (einlass.scan().art === 'bereit') {
          <span>QR-Code der Kinokarte in den Rahmen halten</span>
        }
      </div>
      <div role="alert">
        @if (ergebnis(); as e) {
          <div class="ergebnis" [class]="e.art">
            @if (e.wort) {
              <strong>{{ e.wort }}</strong>
            }
            @if (e.grund) {
              <span>{{ e.grund }}</span>
            }
            <small>Kinokarte {{ e.kartennummer }}</small>
            @if (e.art === 'abgelehnt') {
              <button #weiter type="button" (click)="weiterScannen()">Weiter scannen</button>
            }
          </div>
        }
      </div>
    </div>
    <div class="schalter">
      <button
        matButton="outlined"
        type="button"
        [attr.aria-pressed]="kontrolle.ton()"
        (click)="kontrolle.tonSchalten()"
      >
        Ton <span aria-hidden="true">{{ kontrolle.ton() ? 'an' : 'aus' }}</span>
      </button>
      @if (einlass.kamera()?.hatLicht) {
        <button
          matButton="outlined"
          type="button"
          [attr.aria-pressed]="einlass.licht()"
          (click)="einlass.lichtSchalten()"
        >
          Licht <span aria-hidden="true">{{ einlass.licht() ? 'an' : 'aus' }}</span>
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      max-width: 30rem;
      margin: 0 auto;
    }
    .leiste,
    .schalter {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
    .leiste {
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }
    h1 {
      font: var(--mat-sys-title-medium);
    }
    .leiste button,
    .schalter button {
      min-height: 3rem;
    }
    .schalter {
      margin-top: 0.5rem;
      button {
        flex: 1;
      }
    }
    .kamera {
      position: relative;
      height: min(60dvh, 25rem);
      min-height: 18rem;
      overflow: hidden;
      border-radius: var(--mat-sys-corner-medium);
      color: #fff;
      background: #2b2b2b;
    }
    video {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .rahmen {
      position: absolute;
      inset: 15%;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      border: 4px solid #fff;
      border-radius: 1rem;
      text-align: center;
      span {
        margin: 0.5rem;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        background: rgb(0 0 0 / 70%);
      }
    }
    .ergebnis {
      position: absolute;
      inset: auto 0 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
      background: #333;
      strong {
        font-size: 2rem;
        line-height: 1.1;
      }
      span {
        font-size: 1.1rem;
      }
      small {
        overflow-wrap: anywhere;
      }
      button {
        min-height: 3rem;
        border: 0;
        border-radius: 0.25rem;
        color: #1a1a1a;
        background: #fff;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        &:focus-visible {
          outline: 3px solid #fff;
          outline-offset: 3px;
        }
      }
    }
    .zutritt {
      background: #1b6e20;
    }
    .abgelehnt {
      inset: 0;
      justify-content: center;
      text-align: center;
      background: #a40000;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KameraScan {
  readonly vorstellung = input.required<string>();
  protected readonly einlass = inject(KameraEinlassFacade);
  protected readonly kontrolle = inject(EinlassKontrollierenFacade);

  private readonly flaeche = viewChild.required<ElementRef<HTMLElement>>('flaeche');
  private readonly bild = viewChild.required<ElementRef<HTMLVideoElement>>('bild');
  private readonly weiter = viewChild<ElementRef<HTMLButtonElement>>('weiter');

  protected readonly ergebnis = computed(() => {
    const scan = this.einlass.scan();
    switch (scan.art) {
      case 'bereit':
        return undefined;
      case 'prueft':
        return { ...scan, wort: '', grund: 'Wird geprüft …' };
      case 'zutritt':
        return { ...scan, wort: 'Zutritt', grund: '' };
      case 'abgelehnt':
        return { ...scan, ...ablehnung(scan.fehler) };
    }
  });

  constructor() {
    effect(() => {
      this.einlass.lesen(this.bild().nativeElement);
      this.flaeche().nativeElement.focus();
    });
    effect(() => this.weiter()?.nativeElement.focus());
  }

  protected weiterScannen(): void {
    this.einlass.weiter();
    this.flaeche().nativeElement.focus();
  }
}

/** „Kein Zutritt: Grund“ steht hier in zwei Zeilen. Alles andere heißt: nicht geprüft. */
function ablehnung(fehler: string): { wort: string; grund: string } {
  const texte: Readonly<Record<string, string>> = EINLASS_FEHLER;
  const text = texte[fehler] ?? EINLASS_FEHLER.technisch;
  const [wort, grund] = text.split(': ');
  return grund ? { wort, grund } : { wort: 'Nicht geprüft', grund: text };
}
