import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';

import { formatiereTag, plusTage, Tag } from '../../../shared/zeit';

/** Blättert zwischen Kinowochen. */
@Component({
  selector: 'app-kinowoche-wahl',
  imports: [MatButton],
  template: `
    <button
      matButton="outlined"
      type="button"
      [disabled]="amAnfang()"
      disabledInteractive
      (click)="zurueck()"
    >
      Vorige Kinowoche
    </button>
    <strong>{{ tag(ersterTag()) }} bis {{ tag(letzterTag()) }}</strong>
    <button matButton="outlined" type="button" (click)="gewaehlt.emit(naechste())">
      Nächste Kinowoche
    </button>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      align-items: center;
      margin-bottom: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KinowocheWahl {
  readonly ersterTag = input.required<Tag>();
  /** Erster Tag der Kinowoche, vor die nicht geblättert wird. Fehlt er, geht es beliebig weit zurück. */
  readonly fruehestens = input<Tag>();
  readonly gewaehlt = output<Tag>();

  protected readonly tag = formatiereTag;
  protected readonly amAnfang = computed(() => this.ersterTag() <= (this.fruehestens() ?? ''));
  protected readonly letzterTag = computed(() => plusTage(this.ersterTag(), 6));
  protected readonly naechste = computed(() => plusTage(this.ersterTag(), 7));

  protected zurueck(): void {
    if (!this.amAnfang()) {
      this.gewaehlt.emit(plusTage(this.ersterTag(), -7));
    }
  }
}
