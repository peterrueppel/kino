import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { fehlerfokus, Feldfehler } from '../../../shared/ui/feldfehler';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import {
  formatiereTag,
  formatiereZeitraum,
  heute,
  kinowocheVon,
  plusTage,
  Tag,
} from '../../../shared/zeit';
import { WocheAbrechnenFacade } from '../../application/woche-abrechnen.facade';
import { ABRECHNUNG_FEHLER } from '../fehlertexte';

/** Kinowoche abrechnen, vorbelegt mit der zuletzt beendeten. */
@Component({
  selector: 'app-wochenabrechnung-page',
  imports: [
    Dialog,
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
      <app-fehlermeldung
        [fehler]="tagFehler() ? undefined : facade.abrechnen.fehler()"
        [texte]="texte"
      />
      <form class="formular zeile" (submit)="$event.preventDefault(); fragen()">
        <mat-form-field>
          <mat-label>Erster Tag der Kinowoche</mat-label>
          <input matInput type="date" [formControl]="eingabe" [appFeldfehler]="tagFehler()" />
          <mat-error>{{ tagFehler() }}</mat-error>
        </mat-form-field>
        <button matButton="filled" type="submit">Abrechnen</button>
      </form>
      <app-dialog titel="Kinowoche abrechnen" [laedt]="facade.abrechnen.laedt()">
        <p>
          Die Kinowoche vom {{ zeitraum() }} wird abgerechnet. Das geht nur einmal und lässt sich
          nicht zurücknehmen.
        </p>
        <p>Spätere Rückgaben aus schon abgerechneten Kinowochen werden dabei abgezogen.</p>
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
  protected readonly eingabe = new FormControl(plusTage(kinowocheVon(heute()), -7), {
    nonNullable: true,
  });
  /** Kinowoche, die nach der Rückfrage abgerechnet wird. */
  protected readonly ersterTag = signal(this.eingabe.value);
  protected readonly zeitraum = computed(() =>
    formatiereZeitraum(this.ersterTag(), plusTage(this.ersterTag(), 6)),
  );
  /** Schon vor der Rückfrage erkannt. */
  private readonly eingabeFehler = signal<keyof typeof ABRECHNUNG_FEHLER | undefined>(undefined);
  /** Jeder fachliche Fehler liegt am gewählten Tag. */
  protected readonly tagFehler = computed(() => {
    const fehler = this.eingabeFehler() ?? this.facade.abrechnen.fehler();
    return fehler && fehler !== 'technisch'
      ? ABRECHNUNG_FEHLER[fehler as keyof typeof ABRECHNUNG_FEHLER]
      : undefined;
  });
  private readonly fokussiereFehler = fehlerfokus();
  protected readonly meldung = signal('');
  protected readonly dialog = viewChild.required(Dialog);

  protected fragen(): void {
    const ersterTag = this.eingabe.value;
    this.facade.abrechnen.fehlerVerwerfen();
    this.meldung.set('');
    this.eingabeFehler.set(pruefe(ersterTag));
    if (this.eingabeFehler()) {
      this.fokussiereFehler();
    } else {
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
    this.fokussiereFehler();
  }
}

/** Erspart nur die Rückfrage. Durchgesetzt werden INV-1 und INV-2 im Backend. */
function pruefe(ersterTag: Tag): keyof typeof ABRECHNUNG_FEHLER | undefined {
  if (!ersterTag) {
    return 'Eingabe';
  }
  if (kinowocheVon(ersterTag) !== ersterTag) {
    return 'KinowocheBeginntNichtAmDonnerstag';
  }
  return heute() < plusTage(ersterTag, 7) ? 'KinowocheNichtBeendet' : undefined;
}
