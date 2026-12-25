import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';

import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { tagAusAdresse } from '../../../shared/ui/tag-aus-adresse';
import { Vorstellungstabelle } from '../../../shared/ui/vorstellungstabelle';
import { formatiereTagLang, heute, plusTage, tagVon } from '../../../shared/zeit';
import { KinokartenKaufenFacade } from '../../application/kinokarten-kaufen.facade';
import { KASSE_FEHLER } from '../fehlertexte';

/** Einstieg der Kasse: Vorstellungen eines Tages mit ihrer Auslastung, zuerst die von heute. */
@Component({
  selector: 'app-kasse-page',
  imports: [Fehlermeldung, Kopfzeile, MatButton, Vorstellungstabelle],
  providers: [KinokartenKaufenFacade],
  template: `
    <app-kopfzeile />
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
        <app-vorstellungstabelle
          [beschriftung]="tagLang(adresse.tag())"
          [vorstellungen]="vorstellungen()"
          aktion="Verkaufen"
          ziel="/kartenverkauf/kasse/vorstellung"
        />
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KassePage {
  protected readonly facade = inject(KinokartenKaufenFacade);
  protected readonly adresse = tagAusAdresse();

  protected readonly texte = KASSE_FEHLER;
  protected readonly tagLang = formatiereTagLang;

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
