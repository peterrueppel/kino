import { afterNextRender, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { formatiereGeld } from '../../../shared/geld';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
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
  imports: [Fehlermeldung, Kopfzeile, MatButton, MatFormField, MatInput, MatLabel],
  providers: [AuswertenFacade],
  template: `
    <app-kopfzeile />
    <main class="seite">
      <div class="kopf"><h1>Auslastung</h1></div>
      <form
        class="formular zeile"
        (submit)="$event.preventDefault(); laden(vonFeld.value, bisFeld.value)"
      >
        <mat-form-field>
          <mat-label>Von</mat-label>
          <input #vonFeld matInput type="date" required [value]="von" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>Bis</mat-label>
          <input #bisFeld matInput type="date" required [value]="bis" />
        </mat-form-field>
        <button matButton="filled" type="submit">Anzeigen</button>
      </form>
      <div aria-live="polite">
        @if (facade.auslastung.laedt()) {
          <p>Auslastung wird geladen …</p>
        }
      </div>
      <app-fehlermeldung [fehler]="facade.auslastung.fehler()" [texte]="texte" />
      @if (facade.auslastung.daten(); as vorstellungen) {
        @if (vorstellungen.length > 0) {
          <div class="tabelle">
            <table aria-label="Auslastung">
              <thead>
                <tr>
                  <th scope="col">Vorstellung</th>
                  <th scope="col">Beginn</th>
                  <th scope="col" class="zahl">Verkaufte Kinokarten</th>
                  <th scope="col" class="zahl">Plätze</th>
                  <th scope="col" class="zahl">Auslastung</th>
                  <th scope="col" class="zahl">Einnahmen</th>
                </tr>
              </thead>
              <tbody>
                @for (v of vorstellungen; track v.vorstellungId) {
                  <tr [class.abgesetzt]="v.abgesetzt">
                    <th scope="row">
                      {{ v.titel }}
                      @if (v.abgesetzt) {
                        <span class="marke-klein">Abgesetzt</span>
                      }
                    </th>
                    <td>{{ beginn(v.beginn) }}</td>
                    <td class="zahl">{{ v.verkaufteKinokarten }}</td>
                    <td class="zahl">{{ v.platzanzahl }}</td>
                    <td class="zahl">{{ v.auslastungProzent.replace('.', ',') }} %</td>
                    <td class="zahl">{{ geld(v.einnahmen) }}</td>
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
  protected readonly von = kinowocheVon(heute());
  protected readonly bis = plusTage(this.von, 6);

  constructor() {
    afterNextRender(() => this.laden(this.von, this.bis));
  }

  protected laden(von: string, bis: string): void {
    void this.facade.ladeAuslastungAnzeigen(von, bis);
  }

  protected beginn(zeitpunkt: string): string {
    return `${formatiereTag(tagVon(zeitpunkt))}, ${uhrzeitVon(zeitpunkt)}`;
  }
}
