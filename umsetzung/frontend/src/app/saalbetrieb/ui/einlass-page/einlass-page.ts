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
import { heute, uhrzeitVon } from '../../../shared/zeit';
import { AblaufplaeneAnsehenFacade } from '../../application/ablaufplaene-ansehen.facade';
import { EinlassKontrollierenFacade } from '../../application/einlass-kontrollieren.facade';
import { Veranstaltung, veranstaltungen } from '../../domain/ablauf';
import { EINLASS_FEHLER, PLAN_FEHLER } from '../fehlertexte';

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
          <button matButton="filled" type="submit" [disabled]="einlass.entwerten.laedt()">
            Prüfen
          </button>
        </div>
      </form>
      <div class="ergebnis">
        <div role="status">
          @if (zutritt()) {
            <p class="meldung">Zutritt</p>
          }
        </div>
        <app-fehlermeldung [fehler]="fehler()" [texte]="einlassFehler" />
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EinlassPage {
  protected readonly plaene = inject(AblaufplaeneAnsehenFacade);
  protected readonly einlass = inject(EinlassKontrollierenFacade);
  protected readonly planFehler = PLAN_FEHLER;
  protected readonly einlassFehler = EINLASS_FEHLER;

  protected readonly tag = signal(heute());
  protected readonly vorstellungId = signal('');
  protected readonly zutritt = signal(false);
  private readonly ohneVorstellung = signal(false);
  protected readonly fehler = computed(() =>
    this.ohneVorstellung() ? 'VorstellungFehlt' : this.einlass.entwerten.fehler(),
  );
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
    this.zuruecksetzen();
    this.codeFeld().nativeElement.focus();
  }

  protected async scannen(code: string): Promise<void> {
    this.zuruecksetzen();
    if (!this.vorstellungId()) {
      this.ohneVorstellung.set(true);
      return;
    }
    if (!code.trim()) {
      return;
    }
    // Sofort frei für die nächste Kinokarte.
    this.codeFeld().nativeElement.value = '';
    this.codeFeld().nativeElement.focus();
    this.zutritt.set(await this.einlass.kinokarteEntwerten(code.trim(), this.vorstellungId()));
  }

  private zuruecksetzen(): void {
    this.zutritt.set(false);
    this.ohneVorstellung.set(false);
    this.einlass.entwerten.fehlerVerwerfen();
  }
}
