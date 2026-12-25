import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTagLang, heute, uhrzeitVon } from '../../../shared/zeit';
import { AblaufplaeneAnsehenFacade } from '../../application/ablaufplaene-ansehen.facade';
import { PLAN_FEHLER } from '../fehlertexte';

/** Ablauf eines Tages, für alle Säle oder einen. */
@Component({
  selector: 'app-ablaufplaene-page',
  imports: [Fehlermeldung, Kopfzeile, MatButton, MatFormField, MatInput, MatLabel],
  providers: [AblaufplaeneAnsehenFacade],
  template: `
    <app-kopfzeile />
    <main class="seite">
      <div class="kopf">
        <h1>
          Ablaufpläne<span class="ausdruck">, {{ gezeigterTag() }}</span>
        </h1>
        <button matButton="outlined" type="button" (click)="drucken()">Drucken</button>
      </div>
      <div class="formular zeile">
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
          <mat-label>Saal</mat-label>
          <select #saalFeld matNativeControl (change)="saalId.set(saalFeld.value)">
            <option value="" [selected]="saalId() === ''">Alle Säle</option>
            @for (saal of facade.gesamtablaufplan.daten()?.saele; track saal.saalId) {
              <option [value]="saal.saalId" [selected]="saal.saalId === saalId()">
                {{ saal.saalName }}
              </option>
            }
          </select>
        </mat-form-field>
      </div>
      <div aria-live="polite">
        @if (abfrage().laedt()) {
          <p>Ablaufplan wird geladen …</p>
        }
      </div>
      <app-fehlermeldung
        [fehler]="abfrage().fehler()"
        [texte]="texte"
        [wiederholbar]="true"
        (erneut)="laden()"
      />
      @for (plan of plaene(); track plan.saalId) {
        <h2>{{ plan.saalName }}</h2>
        <div class="tabelle">
          <table [attr.aria-label]="plan.saalName">
            <thead>
              <tr>
                <th scope="col">Ablaufpunkt</th>
                <th scope="col">Beginn</th>
                <th scope="col">Ende</th>
              </tr>
            </thead>
            <tbody>
              @for (punkt of plan.ablaufpunkte; track punkt.beginn) {
                <tr>
                  <th scope="row">
                    <span>{{ punkt.bezeichnung }}</span>
                    @if (punkt.sonderveranstaltung) {
                      <div><span class="marke-klein">Sonderveranstaltung</span></div>
                    }
                  </th>
                  <td>{{ uhrzeit(punkt.beginn) }}</td>
                  <td>{{ uhrzeit(punkt.ende) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @empty {
        @if (!abfrage().laedt() && !abfrage().fehler()) {
          <p class="leer">An diesem Tag gibt es keine Vorstellungen.</p>
        }
      }
    </main>
  `,
  styles: `
    .marke-klein {
      margin: 0.25rem 0;
    }
    .ausdruck {
      display: none;
    }
    @media print {
      .ausdruck {
        display: inline;
      }
      button,
      .formular {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AblaufplaenePage {
  protected readonly facade = inject(AblaufplaeneAnsehenFacade);
  protected readonly texte = PLAN_FEHLER;
  protected readonly uhrzeit = uhrzeitVon;

  protected readonly tag = signal(heute());
  protected readonly saalId = signal('');

  protected readonly abfrage = computed(() =>
    this.saalId() ? this.facade.tagesablaufplan : this.facade.gesamtablaufplan,
  );
  protected readonly plaene = computed(() => {
    const einer = this.facade.tagesablaufplan.daten();
    return this.saalId()
      ? einer
        ? [einer]
        : []
      : (this.facade.gesamtablaufplan.daten()?.saele ?? []);
  });

  /** Tag der gezeigten Pläne. Beim Laden eines anderen Tages stehen die bisherigen noch da. */
  protected readonly gezeigterTag = computed(() =>
    formatiereTagLang(this.plaene()[0]?.tag ?? this.tag()),
  );

  constructor() {
    effect(() => void this.facade.ladeGesamtablaufplanAnzeigen(this.tag()));
    effect(() => {
      if (this.saalId()) {
        void this.facade.ladeTagesablaufplanAnzeigen(this.saalId(), this.tag());
      }
    });
  }

  protected tagWaehlen(tag: string): void {
    if (tag) {
      // An einem anderen Tag kann der gewählte Saal fehlen.
      this.saalId.set('');
      this.tag.set(tag);
    }
  }

  protected laden(): void {
    if (this.saalId()) {
      void this.facade.ladeTagesablaufplanAnzeigen(this.saalId(), this.tag());
    } else {
      void this.facade.ladeGesamtablaufplanAnzeigen(this.tag());
    }
  }

  protected drucken(): void {
    window.print();
  }
}
