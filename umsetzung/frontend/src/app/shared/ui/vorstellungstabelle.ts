import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { Altersfreigabe, formatiereAltersfreigabe } from '../altersfreigabe';
import { formatiereGeld, Geldbetrag } from '../geld';
import { uhrzeitVon, Zeitpunkt } from '../zeit';
import { AuslastungBalken } from './auslastung-balken';

export interface VorstellungInTabelle {
  readonly vorstellungId: string;
  readonly titel: string;
  readonly beginn: Zeitpunkt;
  readonly saalName: string;
  readonly altersfreigabe?: Altersfreigabe;
  readonly kartenpreis: Geldbetrag;
  /** false, sobald die Vorstellung begonnen hat. */
  readonly buchbar: boolean;
  /** Fehlt, solange sie nicht bekannt ist. 100 heißt ausgebucht. */
  readonly auslastungProzent?: number;
}

/**
 * Vorstellungen eines Tages mit Auslastung und dem Weg zum Kauf, für den Wochenplan und die Kasse. Woher die Angaben kommen,
 * entscheidet die Seite. Die Rollen stehen ausdrücklich da, weil die Zeilen auf dem Handy keine Tabelle mehr sind.
 */
@Component({
  selector: 'app-vorstellungstabelle',
  imports: [AuslastungBalken, MatButton, RouterLink],
  template: `
    <div class="tabelle bloecke">
      <table role="table" [attr.aria-label]="beschriftung()">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Vorstellung</th>
            <th role="columnheader" scope="col">Beginn</th>
            <th role="columnheader" scope="col">Kinokarten</th>
            @if (mitAuslastung()) {
              <th role="columnheader" scope="col">Auslastung</th>
            }
            <th role="columnheader" scope="col">Saal</th>
            <th role="columnheader" scope="col">Altersfreigabe</th>
            <th role="columnheader" scope="col" class="zahl">Kartenpreis</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          @for (v of vorstellungen(); track v.vorstellungId) {
            <tr role="row" [class.begonnen]="!v.buchbar">
              <th role="rowheader" scope="row">{{ v.titel }}</th>
              <td role="cell">{{ uhrzeit(v.beginn) }}</td>
              <td role="cell">
                @if (!v.buchbar) {
                  Hat begonnen
                } @else if (v.auslastungProzent === 100) {
                  Ausgebucht
                } @else {
                  <a
                    matButton="outlined"
                    [routerLink]="[ziel(), v.vorstellungId]"
                    [attr.aria-label]="
                      'Kinokarten für ' +
                      v.titel +
                      ' um ' +
                      uhrzeit(v.beginn) +
                      ' Uhr ' +
                      aktion().toLowerCase()
                    "
                    >{{ aktion() }}</a
                  >
                }
              </td>
              @if (mitAuslastung()) {
                <td role="cell" data-spalte="Auslastung">
                  @if (v.auslastungProzent !== undefined) {
                    <app-auslastung-balken [prozent]="v.auslastungProzent" />
                  }
                </td>
              }
              <td role="cell">{{ v.saalName }}</td>
              <td role="cell">{{ v.altersfreigabe ? altersfreigabe(v.altersfreigabe) : '' }}</td>
              <td role="cell" class="zahl">{{ geld(v.kartenpreis) }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Vorstellungstabelle {
  /** Name der Tabelle für Screenreader. */
  readonly beschriftung = input.required<string>();
  readonly vorstellungen = input.required<readonly VorstellungInTabelle[]>();
  readonly aktion = input.required<'Kaufen' | 'Verkaufen'>();
  /** Adresse der Seite zum Kauf, die VorstellungId kommt dahinter. */
  readonly ziel = input.required<string>();
  readonly mitAuslastung = input(true);

  protected readonly uhrzeit = uhrzeitVon;
  protected readonly geld = formatiereGeld;
  protected readonly altersfreigabe = formatiereAltersfreigabe;
}
