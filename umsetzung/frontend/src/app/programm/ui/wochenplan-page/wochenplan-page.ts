import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';

import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { jetztImTakt } from '../../../shared/ui/takt';
import { Vorstellungstabelle } from '../../../shared/ui/vorstellungstabelle';
import { formatiereTagLang, hatBegonnen, kinowocheVon, Tag, tagVon } from '../../../shared/zeit';
import { WochenplanAnsehenFacade } from '../../application/wochenplan-ansehen.facade';
import { filmeIm, jeTag } from '../../domain/wochenplan';
import { Filmplakate } from '../components/filmplakate';
import { kinowocheAusAdresse } from '../components/kinowoche-aus-adresse';
import { KinowocheWahl } from '../components/kinowoche-wahl';
import { PLAN_LADEFEHLER } from '../fehlertexte';

/** Öffentlicher Wochenplan mit dem Weg zum Kauf, für Kinobesucher. */
@Component({
  selector: 'app-wochenplan-page',
  imports: [Fehlermeldung, Filmplakate, KinowocheWahl, Kopfzeile, Vorstellungstabelle],
  providers: [WochenplanAnsehenFacade],
  template: `
    <app-kopfzeile bereich="kinobesucher" />
    <main class="seite">
      <div class="kopf">
        <h1>Wochenplan</h1>
      </div>
      <app-kinowoche-wahl
        [ersterTag]="ersterTag()"
        [fruehestens]="laufende()"
        (gewaehlt)="waehlen($event)"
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
          (erneut)="laden()"
        />
      }
      @if (facade.wochenplan.daten()) {
        @if (filme().length > 0) {
          <app-filmplakate [filme]="filme()" />
        }
        @for (t of tage(); track t.tag) {
          <h2>{{ tagLang(t.tag) }}</h2>
          <app-vorstellungstabelle
            [beschriftung]="tagLang(t.tag)"
            [vorstellungen]="t.eintraege"
            [mitAuslastung]="!facade.auslastung.fehler()"
            aktion="Kaufen"
            ziel="/kartenverkauf/vorstellung"
          />
        } @empty {
          <p class="leer">
            @if (ersterTag() === laufende()) {
              In dieser Kinowoche gibt es keine Vorstellungen mehr.
            } @else {
              In dieser Kinowoche gibt es keine öffentlichen Vorstellungen.
            }
          </p>
        }
      }
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WochenplanPage {
  protected readonly facade = inject(WochenplanAnsehenFacade);
  private readonly adresse = kinowocheAusAdresse();
  private readonly jetzt = jetztImTakt();

  protected readonly texte = PLAN_LADEFEHLER;
  protected readonly tagLang = formatiereTagLang;

  protected readonly laufende = computed(() => kinowocheVon(tagVon(new Date(this.jetzt()))));
  /** Vergangene Kinowochen sehen Kinobesucher nicht, eine alte Adresse führt zur laufenden. */
  protected readonly ersterTag = computed(() => {
    const gewaehlt = this.adresse.ersterTag();
    return gewaehlt < this.laufende() ? this.laufende() : gewaehlt;
  });

  /** Was beginnt, verschwindet auch auf der offenen Seite. */
  private readonly kommende = computed(() =>
    (this.facade.wochenplan.daten()?.eintraege ?? []).filter(
      (v) => !hatBegonnen(v.beginn, this.jetzt()),
    ),
  );
  protected readonly filme = computed(() => filmeIm(this.kommende()));
  protected readonly tage = computed(() => {
    const auslastung = this.facade.auslastung.daten();
    return jeTag(
      this.kommende().map((v) => ({
        ...v,
        buchbar: true,
        auslastungProzent: auslastung?.get(v.vorstellungId),
      })),
    );
  });

  constructor() {
    effect(() => this.laden());
  }

  protected laden(): void {
    void this.facade.ladeWochenplanAnzeigen(this.ersterTag());
  }

  protected waehlen(tag: Tag): void {
    this.adresse.waehlen(tag);
  }
}
