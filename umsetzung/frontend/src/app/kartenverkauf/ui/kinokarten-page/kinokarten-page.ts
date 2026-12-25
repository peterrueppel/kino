import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ActivatedRoute } from '@angular/router';

import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { KinokartenKaufenFacade } from '../../application/kinokarten-kaufen.facade';
import { Vertriebsweg } from '../../domain/verkauf';
import { Auftrag } from '../components/auftrag';

/** Kinokarten über die Auftragsnummer wiederfinden und zurückgeben. */
@Component({
  selector: 'app-kinokarten-page',
  imports: [Auftrag, Kopfzeile, MatButton, MatFormField, MatInput, MatLabel, ReactiveFormsModule],
  providers: [KinokartenKaufenFacade],
  template: `
    <app-kopfzeile [bereich]="vertriebsweg === 'KASSE' ? 'personal' : 'kinobesucher'" />
    <main class="seite">
      <div class="kopf">
        <h1>{{ vertriebsweg === 'KASSE' ? 'Kinokarten zurücknehmen' : 'Meine Kinokarten' }}</h1>
      </div>
      <form class="formular zeile" (submit)="$event.preventDefault(); suchen()">
        <mat-form-field class="nummer">
          <mat-label>Auftragsnummer</mat-label>
          <input matInput type="text" autocomplete="off" [formControl]="eingabe" />
        </mat-form-field>
        <button matButton="filled" type="submit">Anzeigen</button>
      </form>
      @if (auftragsnummer(); as nummer) {
        <app-auftrag [auftragsnummer]="nummer" [vertriebsweg]="vertriebsweg" />
      }
    </main>
  `,
  styles: `
    form {
      margin-bottom: 1.5rem;
    }
    .nummer {
      width: min(26rem, 100%);
    }
    @media print {
      form,
      h1 {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KinokartenPage {
  protected readonly vertriebsweg: Vertriebsweg =
    inject(ActivatedRoute).snapshot.data['vertriebsweg'];
  /** Nach dem Kauf oder dem Neuladen sind die Kinokarten ohne Eingabe wieder da. */
  private readonly gemerkte =
    inject(KinokartenKaufenFacade).gemerkteAuftragsnummer(this.vertriebsweg) ?? '';
  protected readonly eingabe = new FormControl(this.gemerkte, { nonNullable: true });
  protected readonly auftragsnummer = signal(this.gemerkte);

  protected suchen(): void {
    this.auftragsnummer.set(this.eingabe.value.trim());
  }
}
