import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';

import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Fehlerart } from '../../../shared/vorgang';
import { formatiereTagLang, tagVon, uhrzeitVon } from '../../../shared/zeit';
import {
  formatiereSitzplatz,
  KinokarteAnsicht,
  rueckgabeAnbieten,
  Vertriebsweg,
} from '../../domain/verkauf';
import { RUECKGABE_FEHLER } from '../fehlertexte';
import { QrCode } from './qr-code';

/** Kinokarten eines Kaufs, zum Ausdrucken, Vorzeigen und Zurückgeben. */
@Component({
  selector: 'app-kinokartenliste',
  imports: [Dialog, Fehlermeldung, MatButton, QrCode],
  template: `
    <ul aria-label="Kinokarten">
      @for (k of kinokarten(); track k.kartennummer) {
        <li [class.zurueckgegeben]="k.status === 'ZURUECKGEGEBEN'">
          <h2>{{ k.titel }}</h2>
          <p>{{ tag(k.beginn) }}, {{ uhrzeit(k.beginn) }} Uhr</p>
          <p class="platz">{{ platz(k.sitzplatz) }}</p>
          @if (k.status === 'GUELTIG') {
            <app-qr-code [text]="k.kartennummer" />
            <p class="nummer">{{ k.kartennummer }}</p>
            @if (anbieten(k.beginn, vertriebsweg())) {
              <button
                matButton
                type="button"
                [attr.aria-label]="'Kinokarte ' + platz(k.sitzplatz) + ' zurückgeben'"
                (click)="fragen([k])"
              >
                Zurückgeben
              </button>
            } @else {
              <p class="frist">Rückgabe nicht mehr möglich</p>
            }
          } @else {
            <p class="marke-klein">Zurückgegeben</p>
          }
        </li>
      }
    </ul>
    <div class="aktionen">
      <button matButton="outlined" type="button" (click)="drucken()">Drucken</button>
      @if (rueckgebbare().length > 1) {
        <button matButton type="button" (click)="fragen(rueckgebbare())">Alle zurückgeben</button>
      }
    </div>
    <app-dialog titel="Kinokarten zurückgeben" [laedt]="laedt()">
      <app-fehlermeldung [fehler]="fehler()" [texte]="texte" />
      <p>Diese Plätze werden wieder frei, der Preis wird erstattet:</p>
      <ul class="auswahl">
        @for (k of auswahl(); track k.kartennummer) {
          <li>{{ platz(k.sitzplatz) }}</li>
        }
      </ul>
      <div class="aktionen">
        <button
          matButton="filled"
          type="button"
          [disabled]="laedt()"
          (click)="zurueckgeben.emit(auswahl())"
        >
          Verbindlich zurückgeben
        </button>
        <button matButton type="button" [disabled]="laedt()" (click)="schliessen()">
          Behalten
        </button>
      </div>
    </app-dialog>
  `,
  styles: `
    ul[aria-label] {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
      gap: 1rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    ul[aria-label] > li {
      padding: 1rem;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
      overflow-wrap: anywhere;
      break-inside: avoid;
    }
    h2,
    p {
      margin: 0 0 0.5rem;
    }
    .platz {
      font: var(--mat-sys-title-medium);
    }
    .nummer {
      font: var(--mat-sys-body-small);
    }
    .frist,
    .zurueckgegeben {
      color: var(--mat-sys-on-surface-variant);
    }
    @media print {
      button,
      .frist,
      .zurueckgegeben {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Kinokartenliste {
  readonly kinokarten = input.required<readonly KinokarteAnsicht[]>();
  readonly vertriebsweg = input.required<Vertriebsweg>();
  readonly laedt = input(false);
  readonly fehler = input<Fehlerart | undefined>();
  /** Öffnen der Rückfrage, ein alter Fehler gilt dann nicht mehr. */
  readonly begonnen = output<void>();
  readonly zurueckgeben = output<readonly KinokarteAnsicht[]>();

  protected readonly texte = RUECKGABE_FEHLER;
  protected readonly platz = formatiereSitzplatz;
  protected readonly uhrzeit = uhrzeitVon;
  protected readonly anbieten = rueckgabeAnbieten;
  protected readonly rueckgebbare = computed(() =>
    this.kinokarten().filter(
      (k) => k.status === 'GUELTIG' && rueckgabeAnbieten(k.beginn, this.vertriebsweg()),
    ),
  );
  protected readonly auswahl = signal<readonly KinokarteAnsicht[]>([]);
  private readonly dialog = viewChild.required(Dialog);

  schliessen(): void {
    this.dialog().schliessen();
  }

  protected tag(beginn: string): string {
    return formatiereTagLang(tagVon(beginn));
  }

  protected fragen(auswahl: readonly KinokarteAnsicht[]): void {
    this.begonnen.emit();
    this.auswahl.set(auswahl);
    this.dialog().oeffnen();
  }

  protected drucken(): void {
    window.print();
  }
}
