import { inject, Injectable } from '@angular/core';

import { Abfrage, Vorgang } from '../../shared/vorgang';
import { SaalId, SaalUebersicht } from '../domain/saal';
import { SaalEinrichten, SaalUmbauen, SaeleVerwaltenPort } from './saele-verwalten.port';

@Injectable()
export class SaeleVerwaltenFacade {
  private readonly port = inject(SaeleVerwaltenPort);

  readonly saele = new Abfrage<readonly SaalUebersicht[]>();
  readonly aendern = new Vorgang();

  ladeSaeleAnzeigen(): Promise<void> {
    return this.saele.laden(() => this.port.saeleAnzeigen());
  }

  async saalEinrichten(command: SaalEinrichten): Promise<SaalId | undefined> {
    return (await this.aendern.ausfuehren(() => this.port.saalEinrichten(command)))?.wert;
  }

  async saalUmbauen(saalId: SaalId, command: SaalUmbauen): Promise<boolean> {
    return !!(await this.aendern.ausfuehren(() => this.port.saalUmbauen(saalId, command)));
  }
}
