import { inject, Injectable } from '@angular/core';

import { Fehlerart, Vorgang } from '../../shared/vorgang';
import { Kartennummer, VorstellungId } from '../domain/ablauf';
import { EinlassKontrollierenPort } from './einlass-kontrollieren.port';

@Injectable()
export class EinlassKontrollierenFacade {
  private readonly port = inject(EinlassKontrollierenPort);

  private readonly entwerten = new Vorgang();
  private letzte: Promise<unknown> = Promise.resolve();

  /** Prüft eine Kinokarte nach der anderen, keine geht verloren. Liefert den Grund, wenn es keinen Zutritt gibt. */
  kinokarteEntwerten(
    kartennummer: Kartennummer,
    vorstellungId: VorstellungId,
  ): Promise<Fehlerart | undefined> {
    const pruefung = this.letzte.then(async () => {
      await this.entwerten.ausfuehren(() =>
        this.port.kinokarteEntwerten(kartennummer, vorstellungId),
      );
      return this.entwerten.fehler();
    });
    this.letzte = pruefung;
    return pruefung;
  }
}
