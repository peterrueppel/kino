import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTag, heute, kinowocheVon, plusTage } from '../../../shared/zeit';
import { WocheAbrechnenFacade } from '../../application/woche-abrechnen.facade';
import { ABRECHNUNG_FEHLER } from '../fehlertexte';

/** Kinowoche abrechnen, vorbelegt mit der zuletzt beendeten. */
@Component({
  selector: 'app-wochenabrechnung-page',
  imports: [Dialog, Fehlermeldung, Kopfzeile, MatButton, MatFormField, MatInput, MatLabel],
  providers: [WocheAbrechnenFacade],
  template: `
    <app-kopfzeile />
    <main class="seite">
      <div class="kopf"><h1>Wochenabrechnung</h1></div>
      <p>Die Einnahmen aller Vorstellungen der Kinowoche gehen an die Buchhaltung.</p>
      <div role="status">
        @if (meldung()) {
          <p class="meldung">{{ meldung() }}</p>
        }
      </div>
      <app-fehlermeldung [fehler]="facade.abrechnen.fehler()" [texte]="texte" />
      <form class="formular zeile" (submit)="$event.preventDefault(); fragen(tagFeld.value)">
        <mat-form-field>
          <mat-label>Erster Tag der Kinowoche</mat-label>
          <input #tagFeld matInput type="date" required [value]="vorbelegung" />
        </mat-form-field>
        <button matButton="filled" type="submit">Abrechnen</button>
      </form>
      <app-dialog titel="Kinowoche abrechnen" [laedt]="facade.abrechnen.laedt()">
        <p>
          Die Kinowoche ab {{ tag(ersterTag()) }} wird abgerechnet. Das geht nur einmal und lässt
          sich nicht zurücknehmen.
        </p>
        <div class="aktionen">
          <button
            matButton="filled"
            type="button"
            [disabled]="facade.abrechnen.laedt()"
            (click)="abrechnen()"
          >
            Verbindlich abrechnen
          </button>
          <button
            matButton
            type="button"
            [disabled]="facade.abrechnen.laedt()"
            (click)="dialog().schliessen()"
          >
            Abbrechen
          </button>
        </div>
      </app-dialog>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WochenabrechnungPage {
  protected readonly facade = inject(WocheAbrechnenFacade);
  protected readonly texte = ABRECHNUNG_FEHLER;
  protected readonly tag = formatiereTag;
  protected readonly vorbelegung = plusTage(kinowocheVon(heute()), -7);
  protected readonly ersterTag = signal(this.vorbelegung);
  protected readonly meldung = signal('');
  protected readonly dialog = viewChild.required(Dialog);

  protected fragen(ersterTag: string): void {
    if (ersterTag) {
      this.facade.abrechnen.fehlerVerwerfen();
      this.meldung.set('');
      this.ersterTag.set(ersterTag);
      this.dialog().oeffnen();
    }
  }

  protected async abrechnen(): Promise<void> {
    if (await this.facade.wochenabrechnungErstellen(this.ersterTag())) {
      this.meldung.set(`Die Kinowoche ab ${formatiereTag(this.ersterTag())} ist abgerechnet.`);
    }
    // Fehler stehen auf der Seite, dort lässt sich der Tag ändern.
    this.dialog().schliessen();
  }
}
