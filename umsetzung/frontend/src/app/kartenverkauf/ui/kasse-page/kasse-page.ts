import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { formatiereGeld } from '../../../shared/geld';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { tagAusAdresse } from '../../../shared/ui/tag-aus-adresse';
import { formatiereTagLang, heute, plusTage, tagVon, uhrzeitVon } from '../../../shared/zeit';
import { KinokartenKaufenFacade } from '../../application/kinokarten-kaufen.facade';
import { formatiereAltersfreigabe } from '../../domain/verkauf';
import { AuslastungBalken } from '../components/auslastung-balken';
import { KASSE_FEHLER } from '../fehlertexte';

/** Einstieg der Kasse: Vorstellungen eines Tages mit ihrer Auslastung, zuerst die von heute. */
@Component({
  selector: 'app-kasse-page',
  imports: [AuslastungBalken, Fehlermeldung, Kopfzeile, MatButton, RouterLink],
  providers: [KinokartenKaufenFacade],
  template: `
    <app-kopfzeile bereich="kasse" />
    <main class="seite">
      <div class="kopf"><h1>Kasse: Vorstellung wählen</h1></div>
      <div class="tagwahl">
        <button matButton="outlined" type="button" (click)="blaettern(-1)">Voriger Tag</button>
        <h2 aria-live="polite">{{ istHeute() ? 'Heute, ' : '' }}{{ tagLang(adresse.tag()) }}</h2>
        <button matButton="outlined" type="button" (click)="blaettern(1)">Nächster Tag</button>
        <button
          matButton="outlined"
          type="button"
          [disabled]="istHeute()"
          disabledInteractive
          (click)="zuHeute()"
        >
          Heute
        </button>
      </div>
      <div aria-live="polite">
        @if (facade.vorstellungen.laedt()) {
          <p>Vorstellungen werden geladen …</p>
        }
      </div>
      <app-fehlermeldung
        [fehler]="facade.vorstellungen.fehler()"
        [texte]="texte"
        [wiederholbar]="true"
        (erneut)="laden()"
      />
      @if (vorstellungen().length > 0) {
        <div class="tabelle">
          <table [attr.aria-label]="tagLang(adresse.tag())">
            <thead>
              <tr>
                <th scope="col">Vorstellung</th>
                <th scope="col">Beginn</th>
                <th scope="col">Kinokarten</th>
                <th scope="col">Auslastung</th>
                <th scope="col">Saal</th>
                <th scope="col">Altersfreigabe</th>
                <th scope="col" class="zahl">Kartenpreis</th>
              </tr>
            </thead>
            <tbody>
              @for (v of vorstellungen(); track v.vorstellungId) {
                <tr [class.begonnen]="!v.buchbar">
                  <th scope="row">{{ v.titel }}</th>
                  <td>{{ uhrzeit(v.beginn) }}</td>
                  <td>
                    @if (!v.buchbar) {
                      Hat begonnen
                    } @else if (v.auslastungProzent === 100) {
                      Ausgebucht
                    } @else {
                      <a
                        matButton="outlined"
                        [routerLink]="['/kartenverkauf/kasse/vorstellung', v.vorstellungId]"
                        [attr.aria-label]="
                          'Kinokarten für ' +
                          v.titel +
                          ' um ' +
                          uhrzeit(v.beginn) +
                          ' Uhr verkaufen'
                        "
                        >Verkaufen</a
                      >
                    }
                  </td>
                  <td><app-auslastung-balken [prozent]="v.auslastungProzent" /></td>
                  <td>{{ v.saalName }}</td>
                  <td>{{ v.altersfreigabe ? altersfreigabe(v.altersfreigabe) : '' }}</td>
                  <td class="zahl">{{ geld(v.kartenpreis) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (!facade.vorstellungen.laedt() && !facade.vorstellungen.fehler()) {
        <p class="leer">
          An diesem Tag gibt es keine Vorstellungen, für die Kinokarten verkauft werden.
        </p>
      }
    </main>
  `,
  styles: `
    .tagwahl {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      align-items: center;
      margin-bottom: 1rem;

      > h2 {
        min-width: 20rem;
        margin: 0;
        text-align: center;
      }
    }
    .begonnen {
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KassePage {
  protected readonly facade = inject(KinokartenKaufenFacade);
  protected readonly adresse = tagAusAdresse();

  protected readonly texte = KASSE_FEHLER;
  protected readonly tagLang = formatiereTagLang;
  protected readonly uhrzeit = uhrzeitVon;
  protected readonly geld = formatiereGeld;
  protected readonly altersfreigabe = formatiereAltersfreigabe;

  protected readonly istHeute = computed(() => this.adresse.tag() === heute());
  /** Beim Blättern verschwinden die Vorstellungen des vorigen Tages sofort. */
  protected readonly vorstellungen = computed(() =>
    (this.facade.vorstellungen.daten() ?? []).filter(
      (v) => tagVon(v.beginn) === this.adresse.tag(),
    ),
  );

  constructor() {
    effect(() => this.laden());
  }

  protected laden(): void {
    void this.facade.ladeVorstellungenZumVerkaufAnzeigen(this.adresse.tag());
  }

  protected blaettern(tage: number): void {
    this.adresse.waehlen(plusTage(this.adresse.tag(), tage));
  }

  protected zuHeute(): void {
    if (!this.istHeute()) {
      this.adresse.waehlen(heute());
    }
  }
}
