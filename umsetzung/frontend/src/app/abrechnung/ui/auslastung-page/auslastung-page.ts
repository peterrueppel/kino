import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { formatiereGeld } from '../../../shared/geld';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { fehlerfokus, Feldfehler } from '../../../shared/ui/feldfehler';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import {
  formatiereTag,
  heute,
  kinowocheVon,
  plusTage,
  tagVon,
  uhrzeitVon,
} from '../../../shared/zeit';
import { AuswertenFacade } from '../../application/auswerten.facade';
import { AUSLASTUNG_FEHLER } from '../fehlertexte';

/** Verkaufte Kinokarten, Einnahmen und Auslastung je Vorstellung, zuerst für die laufende Kinowoche. */
@Component({
  selector: 'app-auslastung-page',
  imports: [
    Fehlermeldung,
    Feldfehler,
    Kopfzeile,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
  ],
  providers: [AuswertenFacade],
  template: `
    <app-kopfzeile />
    <main class="seite">
      <div class="kopf"><h1>Auslastung</h1></div>
      <form class="formular zeile" (submit)="$event.preventDefault(); laden()">
        <mat-form-field>
          <mat-label>Von</mat-label>
          <input matInput type="date" [formControl]="von" [appFeldfehler]="vonFehler()" />
          <mat-error>{{ vonFehler() }}</mat-error>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Bis</mat-label>
          <input matInput type="date" [formControl]="bis" [appFeldfehler]="bisFehler()" />
          <mat-error>{{ bisFehler() }}</mat-error>
        </mat-form-field>
        <button matButton="filled" type="submit">Anzeigen</button>
      </form>
      <div aria-live="polite">
        @if (facade.auslastung.laedt()) {
          <p>Auslastung wird geladen …</p>
        }
      </div>
      <app-fehlermeldung
        [fehler]="uebrigerFehler()"
        [texte]="texte"
        [wiederholbar]="true"
        (erneut)="laden()"
      />
      @if (facade.auslastung.daten(); as vorstellungen) {
        @if (vorstellungen.length > 0) {
          <!-- Die Rollen stehen ausdrücklich da, weil die Zeilen auf dem Handy keine Tabelle mehr sind. -->
          <div class="tabelle bloecke">
            <table role="table" aria-label="Auslastung">
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">Vorstellung</th>
                  <th role="columnheader" scope="col">Beginn</th>
                  <th role="columnheader" scope="col" class="zahl">Verkaufte Kinokarten</th>
                  <th role="columnheader" scope="col" class="zahl">Plätze</th>
                  <th role="columnheader" scope="col" class="zahl">Auslastung</th>
                  <th role="columnheader" scope="col" class="zahl">Einnahmen</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                @for (v of vorstellungen; track v.vorstellungId) {
                  <tr role="row" [class.abgesetzt]="v.abgesetzt">
                    <th role="rowheader" scope="row">
                      {{ v.titel }}
                      @if (v.abgesetzt) {
                        <span class="marke-klein">Abgesetzt</span>
                      }
                    </th>
                    <td role="cell">{{ beginn(v.beginn) }}</td>
                    <td role="cell" class="zahl" data-spalte="Verkaufte Kinokarten">
                      {{ v.verkaufteKinokarten }}
                    </td>
                    <td role="cell" class="zahl" data-spalte="Plätze">{{ v.platzanzahl }}</td>
                    <td role="cell" class="zahl" data-spalte="Auslastung">
                      {{ v.auslastungProzent.replace('.', ',') }} %
                    </td>
                    <td role="cell" class="zahl" data-spalte="Einnahmen">
                      {{ geld(v.einnahmen) }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="leer">In diesem Zeitraum gibt es keine Vorstellungen.</p>
        }
      }
    </main>
  `,
  styles: `
    form {
      margin-bottom: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuslastungPage {
  protected readonly facade = inject(AuswertenFacade);
  protected readonly texte = AUSLASTUNG_FEHLER;
  protected readonly geld = formatiereGeld;
  protected readonly von = new FormControl(kinowocheVon(heute()), { nonNullable: true });
  protected readonly bis = new FormControl(plusTage(this.von.value, 6), { nonNullable: true });
  private readonly fehlt = signal<readonly ('von' | 'bis')[]>([]);
  private readonly fokussiereFehler = fehlerfokus();

  protected readonly vonFehler = computed(() =>
    this.fehlt().includes('von') ? AUSLASTUNG_FEHLER.TagFehlt : undefined,
  );
  protected readonly bisFehler = computed(() => {
    if (this.fehlt().includes('bis')) {
      return AUSLASTUNG_FEHLER.TagFehlt;
    }
    return this.facade.auslastung.fehler() === 'Eingabe' ? AUSLASTUNG_FEHLER.Eingabe : undefined;
  });
  protected readonly uebrigerFehler = computed(() =>
    this.facade.auslastung.fehler() === 'Eingabe' ? undefined : this.facade.auslastung.fehler(),
  );

  constructor() {
    afterNextRender(() => void this.laden());
  }

  protected async laden(): Promise<void> {
    const [von, bis] = [this.von.value, this.bis.value];
    this.fehlt.set([...(von ? [] : ['von' as const]), ...(bis ? [] : ['bis' as const])]);
    if (von && bis) {
      await this.facade.ladeAuslastungAnzeigen(von, bis);
    } else {
      this.facade.auslastungVerwerfen();
    }
    this.fokussiereFehler();
  }

  protected beginn(zeitpunkt: string): string {
    return `${formatiereTag(tagVon(zeitpunkt))}, ${uhrzeitVon(zeitpunkt)}`;
  }
}
