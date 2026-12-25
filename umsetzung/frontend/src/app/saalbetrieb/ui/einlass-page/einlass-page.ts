import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { Fehlerart } from '../../../shared/vorgang';
import { heute, uhrzeitVon } from '../../../shared/zeit';
import { AblaufplaeneAnsehenFacade } from '../../application/ablaufplaene-ansehen.facade';
import { EinlassKontrollierenFacade } from '../../application/einlass-kontrollieren.facade';
import { Kartennummer, Veranstaltung, veranstaltungen } from '../../domain/ablauf';
import { EINLASS_FEHLER, PLAN_FEHLER } from '../fehlertexte';

interface Ergebnis {
  readonly kartennummer: Kartennummer;
  readonly fehler: Fehlerart | undefined;
}

/** Kinokarten scannen. Der Scanner arbeitet wie eine Tastatur und schließt mit der Eingabetaste ab. */
@Component({
  selector: 'app-einlass-page',
  imports: [Fehlermeldung, Kopfzeile, MatButton, MatFormField, MatInput, MatLabel],
  providers: [AblaufplaeneAnsehenFacade, EinlassKontrollierenFacade],
  template: `
    <app-kopfzeile />
    <main class="seite">
      <div class="kopf"><h1>Einlass</h1></div>
      <app-fehlermeldung
        [fehler]="plaene.gesamtablaufplan.fehler()"
        [texte]="planFehler"
        [wiederholbar]="true"
        (erneut)="plaene.ladeGesamtablaufplanAnzeigen(tag())"
      />
      <form class="formular" (submit)="$event.preventDefault(); scannen(codeFeld.value)">
        <div class="paar">
          <mat-form-field>
            <mat-label>Tag</mat-label>
            <input
              #tagFeld
              matInput
              type="date"
              [value]="tag()"
              (change)="tagWaehlen(tagFeld.value)"
            />
          </mat-form-field>
          <mat-form-field>
            <mat-label>Vorstellung</mat-label>
            <select #auswahl matNativeControl (change)="vorstellungWaehlen(auswahl.value)">
              <option value="" [selected]="vorstellungId() === ''">Bitte wählen</option>
              @for (v of auswahlliste(); track v.vorstellungId) {
                <option [value]="v.vorstellungId" [selected]="v.vorstellungId === vorstellungId()">
                  {{ beschriftung(v) }}
                </option>
              }
            </select>
          </mat-form-field>
        </div>
        <mat-form-field>
          <mat-label>Kartennummer</mat-label>
          <input #codeFeld matInput type="text" autocomplete="off" />
        </mat-form-field>
        <div class="aktionen">
          <button matButton="filled" type="submit">Prüfen</button>
        </div>
      </form>
      <div class="ergebnis">
        <div role="status">
          @for (e of zutritte(); track $index) {
            <p class="meldung">
              Zutritt <span class="nummer">Kinokarte {{ e.kartennummer }}</span>
            </p>
          }
        </div>
        @for (e of abgelehnte(); track $index) {
          <app-fehlermeldung [fehler]="e.fehler" [texte]="einlassFehler" />
          <p class="nummer">Kinokarte {{ e.kartennummer }}</p>
        }
        @if (offen() > 0) {
          <p class="nummer">Wird geprüft …</p>
        }
        @if (ohneVorstellung()) {
          <app-fehlermeldung fehler="VorstellungFehlt" [texte]="einlassFehler" />
        }
      </div>
    </main>
  `,
  styles: `
    form {
      max-width: 45rem;
    }
    .ergebnis {
      margin-top: 1rem;
      font: var(--mat-sys-headline-small);
    }
    .nummer {
      display: block;
      font: var(--mat-sys-body-medium);
      overflow-wrap: anywhere;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EinlassPage {
  protected readonly plaene = inject(AblaufplaeneAnsehenFacade);
  private readonly einlass = inject(EinlassKontrollierenFacade);
  protected readonly planFehler = PLAN_FEHLER;
  protected readonly einlassFehler = EINLASS_FEHLER;

  protected readonly tag = signal(heute());
  protected readonly vorstellungId = signal('');
  protected readonly ohneVorstellung = signal(false);
  /** Gescannte Kinokarten, deren Prüfung noch läuft. */
  protected readonly offen = signal(0);
  /** Alle Ergebnisse, seit zuletzt nichts mehr offen war. So verdrängt bei schnellen Scans keines das andere. */
  private readonly ergebnisse = signal<readonly Ergebnis[]>([]);
  protected readonly zutritte = computed(() => this.ergebnisse().filter((e) => !e.fehler));
  protected readonly abgelehnte = computed(() => this.ergebnisse().filter((e) => e.fehler));
  protected readonly auswahlliste = computed(() => {
    const plan = this.plaene.gesamtablaufplan.daten();
    return plan ? veranstaltungen(plan) : [];
  });

  private readonly codeFeld = viewChild.required<ElementRef<HTMLInputElement>>('codeFeld');

  constructor() {
    effect(() => void this.plaene.ladeGesamtablaufplanAnzeigen(this.tag()));
  }

  protected beschriftung(v: Veranstaltung): string {
    return `${uhrzeitVon(v.beginn)} ${v.titel}, ${v.saalName}`;
  }

  protected tagWaehlen(tag: string): void {
    if (tag) {
      this.vorstellungWaehlen('');
      this.tag.set(tag);
    }
  }

  protected vorstellungWaehlen(id: string): void {
    this.vorstellungId.set(id);
    this.ohneVorstellung.set(false);
    this.ergebnisse.set([]);
    this.codeFeld().nativeElement.focus();
  }

  protected async scannen(code: string): Promise<void> {
    this.ohneVorstellung.set(false);
    if (this.offen() === 0) {
      this.ergebnisse.set([]);
    }
    if (!this.vorstellungId()) {
      this.ohneVorstellung.set(true);
      return;
    }
    const kartennummer = code.trim();
    if (!kartennummer) {
      return;
    }
    // Sofort frei für die nächste Kinokarte.
    this.codeFeld().nativeElement.value = '';
    this.codeFeld().nativeElement.focus();
    this.offen.update((n) => n + 1);
    const fehler = await this.einlass.kinokarteEntwerten(kartennummer, this.vorstellungId());
    this.offen.update((n) => n - 1);
    this.ergebnisse.update((bisher) => [...bisher, { kartennummer, fehler }]);
  }
}
