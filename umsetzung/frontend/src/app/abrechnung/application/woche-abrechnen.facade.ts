import { inject, Injectable } from '@angular/core';

import { Vorgang } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import { WocheAbrechnenPort } from './woche-abrechnen.port';

@Injectable()
export class WocheAbrechnenFacade {
  private readonly port = inject(WocheAbrechnenPort);

  readonly abrechnen = new Vorgang();

  async wochenabrechnungErstellen(ersterTag: Tag): Promise<boolean> {
    return !!(await this.abrechnen.ausfuehren(() =>
      this.port.wochenabrechnungErstellen(ersterTag),
    ));
  }
}
