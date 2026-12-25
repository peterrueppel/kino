import { inject, Injectable } from '@angular/core';

import { Vorgang } from '../../shared/vorgang';
import { Kartennummer, VorstellungId } from '../domain/ablauf';
import { EinlassKontrollierenPort } from './einlass-kontrollieren.port';

@Injectable()
export class EinlassKontrollierenFacade {
  private readonly port = inject(EinlassKontrollierenPort);

  readonly entwerten = new Vorgang();

  async kinokarteEntwerten(
    kartennummer: Kartennummer,
    vorstellungId: VorstellungId,
  ): Promise<boolean> {
    return !!(await this.entwerten.ausfuehren(() =>
      this.port.kinokarteEntwerten(kartennummer, vorstellungId),
    ));
  }
}
