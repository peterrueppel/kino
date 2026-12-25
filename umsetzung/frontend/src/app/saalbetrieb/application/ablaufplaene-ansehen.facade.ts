import { inject, Injectable } from '@angular/core';

import { Abfrage } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import { Gesamtablaufplan, SaalId, Tagesablaufplan } from '../domain/ablauf';
import { AblaufplaeneAnsehenPort } from './ablaufplaene-ansehen.port';

@Injectable()
export class AblaufplaeneAnsehenFacade {
  private readonly port = inject(AblaufplaeneAnsehenPort);

  readonly gesamtablaufplan = new Abfrage<Gesamtablaufplan>();
  readonly tagesablaufplan = new Abfrage<Tagesablaufplan>();

  ladeGesamtablaufplanAnzeigen(tag: Tag): Promise<void> {
    return this.gesamtablaufplan.laden(() => this.port.gesamtablaufplanAnzeigen(tag));
  }

  ladeTagesablaufplanAnzeigen(saalId: SaalId, tag: Tag): Promise<void> {
    return this.tagesablaufplan.laden(() => this.port.tagesablaufplanAnzeigen(saalId, tag));
  }
}
