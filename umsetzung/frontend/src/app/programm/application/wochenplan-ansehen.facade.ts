import { inject, Injectable } from '@angular/core';

import { Abfrage } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import { WochenplanAnsicht } from '../domain/wochenplan';
import { AuslastungJeVorstellung, VorstellungsauslastungPort } from './vorstellungsauslastung.port';
import { WochenplanAnsehenPort } from './wochenplan-ansehen.port';

@Injectable()
export class WochenplanAnsehenFacade {
  private readonly port = inject(WochenplanAnsehenPort);
  private readonly auslastungPort = inject(VorstellungsauslastungPort);

  readonly wochenplan = new Abfrage<WochenplanAnsicht>();
  readonly auslastung = new Abfrage<AuslastungJeVorstellung>();

  /** Der Wochenplan wartet nicht auf die Auslastung und bleibt ohne sie nutzbar. */
  async ladeWochenplanAnzeigen(ersterTag: Tag): Promise<void> {
    await Promise.all([
      this.wochenplan.laden(() => this.port.wochenplanAnzeigen(ersterTag)),
      this.auslastung.laden(() => this.auslastungPort.vorstellungsauslastungAnzeigen(ersterTag)),
    ]);
  }
}
