import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { formatiereGeld } from '../../../shared/geld';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTagLang, uhrzeitVon } from '../../../shared/zeit';
import { WochenplanAnsehenFacade } from '../../application/wochenplan-ansehen.facade';
import { formatiereAltersfreigabe } from '../../domain/film';
import { filmeIm, jeTag } from '../../domain/wochenplan';
import { Filmplakate } from '../components/filmplakate';
import { kinowocheAusAdresse } from '../components/kinowoche-aus-adresse';
import { KinowocheWahl } from '../components/kinowoche-wahl';
import { PLAN_LADEFEHLER } from '../fehlertexte';

/** Öffentlicher Wochenplan mit dem Weg zum Kauf, für Kinobesucher und an der Kasse. */
@Component({
  selector: 'app-wochenplan-page',
  imports: [Fehlermeldung, Filmplakate, KinowocheWahl, Kopfzeile, MatButton, RouterLink],
  providers: [WochenplanAnsehenFacade],
  template: `
    <app-kopfzeile [bereich]="kasse ? 'kasse' : 'kinobesucher'" />
    <main class="seite">
      <div class="kopf">
        <h1>{{ kasse ? 'Kasse: Vorstellung wählen' : 'Wochenplan' }}</h1>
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
        @if (!kasse && filme().length > 0) {
          <app-filmplakate [filme]="filme()" />
        }
        @for (t of tage(); track t.tag) {
          <h2>{{ tagLang(t.tag) }}</h2>
          <div class="tabelle">
            <table [attr.aria-label]="tagLang(t.tag)">
              <thead>
                <tr>
                  <th scope="col">Vorstellung</th>
                  <th scope="col">Beginn</th>
                  <th scope="col">Kinokarten</th>
                  <th scope="col">Saal</th>
                  <th scope="col">Altersfreigabe</th>
                  <th scope="col" class="zahl">Kartenpreis</th>
                </tr>
              </thead>
              <tbody>
                @for (v of t.eintraege; track v.vorstellungId) {
                  <tr>
                    <th scope="row">{{ v.titel }}</th>
                    <td>{{ uhrzeit(v.beginn) }}</td>
                    <td>
                      <a
                        matButton="outlined"
                        [routerLink]="[kaufpfad, v.vorstellungId]"
                        [attr.aria-label]="
                          'Kinokarten für ' + v.titel + ' um ' + uhrzeit(v.beginn) + ' Uhr ' + verb
                        "
                        >{{ kasse ? 'Verkaufen' : 'Kaufen' }}</a
                      >
                    </td>
                    <td>{{ v.saalName }}</td>
                    <td>{{ v.altersfreigabe ? altersfreigabe(v.altersfreigabe) : '' }}</td>
                    <td class="zahl">{{ geld(v.kartenpreis) }}</td>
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WochenplanPage {
  protected readonly facade = inject(WochenplanAnsehenFacade);
  protected readonly kinowoche = kinowocheAusAdresse();
  protected readonly kasse: boolean = inject(ActivatedRoute).snapshot.data['kasse'] ?? false;
  protected readonly kaufpfad = this.kasse
    ? '/kartenverkauf/kasse/vorstellung'
    : '/kartenverkauf/vorstellung';
  protected readonly verb = this.kasse ? 'verkaufen' : 'kaufen';

  protected readonly texte = PLAN_LADEFEHLER;
  protected readonly tagLang = formatiereTagLang;
  protected readonly uhrzeit = uhrzeitVon;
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
