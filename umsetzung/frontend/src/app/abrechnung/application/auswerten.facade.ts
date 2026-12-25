import { inject, Injectable } from '@angular/core';

import { Abfrage } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import { Auslastung } from '../domain/auslastung';
import { AuswertenPort } from './auswerten.port';

@Injectable()
export class AuswertenFacade {
  private readonly port = inject(AuswertenPort);

  readonly auslastung = new Abfrage<readonly Auslastung[]>();

  auslastungVerwerfen(): void {
    this.auslastung.verwerfen();
  }

  ladeAuslastungAnzeigen(von: Tag, bis: Tag): Promise<void> {
    return this.auslastung.laden(() => this.port.auslastungAnzeigen(von, bis));
  }
}
