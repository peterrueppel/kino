import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { formatiereGeld } from '../../../shared/geld';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTagLang, hatBegonnen, uhrzeitVon } from '../../../shared/zeit';
import { WochenplanAnsehenFacade } from '../../application/wochenplan-ansehen.facade';
import { formatiereAltersfreigabe } from '../../domain/film';
import { filmeIm, jeTag } from '../../domain/wochenplan';
import { Filmplakate } from '../components/filmplakate';
import { kinowocheAusAdresse } from '../components/kinowoche-aus-adresse';
import { KinowocheWahl } from '../components/kinowoche-wahl';
import { PLAN_LADEFEHLER } from '../fehlertexte';

/** Öffentlicher Wochenplan mit dem Weg zum Kauf, für Kinobesucher. */
@Component({
  selector: 'app-wochenplan-page',
  imports: [Fehlermeldung, Filmplakate, KinowocheWahl, Kopfzeile, MatButton, RouterLink],
  providers: [WochenplanAnsehenFacade],
  template: `
    <app-kopfzeile bereich="kinobesucher" />
    <main class="seite">
      <div class="kopf">
        <h1>Wochenplan</h1>
      </div>
      <app-kinowoche-wahl
        [ersterTag]="kinowoche.ersterTag()"
        (gewaehlt)="kinowoche.waehlen($event)"
      />
      <div aria-live="polite">
        @if (facade.wochenplan.laedt()) {
          <p>Wochenplan wird geladen …</p>
        }
      </div>
      @if (facade.wochenplan.fehler() === 'WochenplanUnbekannt') {
        <p class="leer">Für diese Kinowoche gibt es noch keinen Wochenplan.</p>
      } @else {
        <app-fehlermeldung
          [fehler]="facade.wochenplan.fehler()"
          [texte]="texte"
          [wiederholbar]="true"
          (erneut)="facade.ladeWochenplanAnzeigen(kinowoche.ersterTag())"
        />
      }
      @if (facade.wochenplan.daten()) {
        @if (filme().length > 0) {
          <app-filmplakate [filme]="filme()" />
        }
        @for (t of tage(); track t.tag) {
          <h2>{{ tagLang(t.tag) }}</h2>
          <!-- Die Rollen stehen ausdrücklich da, weil die Zeilen auf dem Handy keine Tabelle mehr sind. -->
          <div class="tabelle">
            <table role="table" [attr.aria-label]="tagLang(t.tag)">
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">Vorstellung</th>
                  <th role="columnheader" scope="col">Beginn</th>
                  <th role="columnheader" scope="col">Kinokarten</th>
                  <th role="columnheader" scope="col">Saal</th>
                  <th role="columnheader" scope="col">Altersfreigabe</th>
                  <th role="columnheader" scope="col" class="zahl">Kartenpreis</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                @for (v of t.eintraege; track v.vorstellungId) {
                  <tr role="row" [class.begonnen]="hatBegonnen(v.beginn)">
                    <th role="rowheader" scope="row">{{ v.titel }}</th>
                    <td role="cell">{{ uhrzeit(v.beginn) }}</td>
                    <td role="cell">
                      @if (hatBegonnen(v.beginn)) {
                        Hat begonnen
                      } @else {
                        <a
                          matButton="outlined"
                          [routerLink]="['/kartenverkauf/vorstellung', v.vorstellungId]"
                          [attr.aria-label]="
                            'Kinokarten für ' + v.titel + ' um ' + uhrzeit(v.beginn) + ' Uhr kaufen'
                          "
                          >Kaufen</a
                        >
                      }
                    </td>
                    <td role="cell">{{ v.saalName }}</td>
                    <td role="cell">
                      {{ v.altersfreigabe ? altersfreigabe(v.altersfreigabe) : '' }}
                    </td>
                    <td role="cell" class="zahl">{{ geld(v.kartenpreis) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @empty {
          <p class="leer">In dieser Kinowoche gibt es keine öffentlichen Vorstellungen.</p>
        }
      }
    </main>
  `,
  styles: `
    /* Auf dem Handy je Vorstellung ein Block: oben Titel und Uhrzeit, darunter Kauf und übrige Angaben. */
    @media (max-width: 40rem) {
      table,
      tbody {
        display: block;
      }
      thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      tbody tr {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem 1rem;
        align-items: center;
        padding: 0.75rem 1rem;
      }
      tbody th,
      tbody td {
        height: auto;
        padding: 0;
      }
      tbody th {
        flex: 1 1 calc(100% - 9rem);
        min-width: 0;
        overflow-wrap: break-word;
        hyphens: auto;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WochenplanPage {
  protected readonly facade = inject(WochenplanAnsehenFacade);
  protected readonly kinowoche = kinowocheAusAdresse();

  protected readonly texte = PLAN_LADEFEHLER;
  protected readonly tagLang = formatiereTagLang;
  protected readonly uhrzeit = uhrzeitVon;
  protected readonly hatBegonnen = hatBegonnen;
  protected readonly geld = formatiereGeld;
  protected readonly altersfreigabe = formatiereAltersfreigabe;
  protected readonly tage = computed(() => jeTag(this.facade.wochenplan.daten()?.eintraege ?? []));

  protected readonly filme = computed(() =>
    filmeIm(this.facade.wochenplan.daten()?.eintraege ?? []),
  );

  constructor() {
    effect(() => void this.facade.ladeWochenplanAnzeigen(this.kinowoche.ersterTag()));
  }
}
