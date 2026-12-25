import { inject, Injectable } from '@angular/core';

import { Abfrage } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import { WochenplanAnsicht } from '../domain/wochenplan';
import { WochenplanAnsehenPort } from './wochenplan-ansehen.port';

@Injectable()
export class WochenplanAnsehenFacade {
  private readonly port = inject(WochenplanAnsehenPort);

  readonly wochenplan = new Abfrage<WochenplanAnsicht>();

  ladeWochenplanAnzeigen(tag: Tag): Promise<void> {
    return this.wochenplan.laden(() => this.port.wochenplanAnzeigen(tag));
  }
}
