import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { KinokartenKaufenFacade } from '../../application/kinokarten-kaufen.facade';
import { Auftragsnummer, KinokarteAnsicht, Vertriebsweg } from '../../domain/verkauf';
import { KINOKARTEN_FEHLER } from '../fehlertexte';
import { Kinokartenliste } from './kinokartenliste';

/** Lädt die Kinokarten zu einer Auftragsnummer und führt die Rückgabe aus. Die Facade stellt die Seite bereit. */
@Component({
  selector: 'app-auftrag',
  imports: [Fehlermeldung, Kinokartenliste],
  template: `
    <div role="status">
      @if (meldung()) {
        <p class="meldung">{{ meldung() }}</p>
      }
    </div>
    <div aria-live="polite">
      @if (facade.kinokarten.laedt()) {
        <p>Kinokarten werden geladen …</p>
      }
    </div>
    <app-fehlermeldung
      [fehler]="facade.kinokarten.fehler()"
      [texte]="texte"
      [wiederholbar]="facade.kinokarten.fehler() === 'technisch'"
      (erneut)="laden()"
    />
    @if (facade.kinokarten.daten(); as kinokarten) {
      <app-kinokartenliste
        [kinokarten]="kinokarten"
        [vertriebsweg]="vertriebsweg()"
        [laedt]="facade.rueckgabe.laedt()"
        [fehler]="facade.rueckgabe.fehler()"
        (begonnen)="facade.rueckgabe.fehlerVerwerfen()"
        (zurueckgeben)="zurueckgeben($event)"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Auftrag {
  readonly auftragsnummer = input.required<Auftragsnummer>();
  readonly vertriebsweg = input.required<Vertriebsweg>();

  protected readonly facade = inject(KinokartenKaufenFacade);
  protected readonly texte = KINOKARTEN_FEHLER;
  protected readonly meldung = signal('');
  private readonly liste = viewChild(Kinokartenliste);

  constructor() {
    effect(() => {
      this.auftragsnummer();
      this.meldung.set('');
      void this.laden();
    });
  }

  protected laden(): Promise<void> {
    return this.facade.ladeKinokartenAnzeigen(this.auftragsnummer(), this.vertriebsweg());
  }

  protected async zurueckgeben(auswahl: readonly KinokarteAnsicht[]): Promise<void> {
    const gelungen = await this.facade.kinokartenZurueckgeben(auswahl[0].vorstellungId, {
      auftragsnummer: this.auftragsnummer(),
      kartennummern: auswahl.map((k) => k.kartennummer),
      vertriebsweg: this.vertriebsweg(),
    });
    if (gelungen) {
      this.liste()?.schliessen();
      this.meldung.set(
        auswahl.length === 1
          ? 'Die Kinokarte ist zurückgegeben.'
          : 'Die Kinokarten sind zurückgegeben.',
      );
      void this.laden();
    }
  }
}
