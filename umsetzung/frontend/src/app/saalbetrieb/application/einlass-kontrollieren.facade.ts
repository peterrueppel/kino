import { inject, Injectable, signal } from '@angular/core';

import { Abfrage, Fehlerart, Vorgang } from '../../shared/vorgang';
import { Einlass, Kartennummer, moeglicheKartennummer, VorstellungId } from '../domain/ablauf';
import { EinlassKontrollierenPort } from './einlass-kontrollieren.port';
import { GeraetPort } from './geraet.port';

@Injectable()
export class EinlassKontrollierenFacade {
  private readonly port = inject(EinlassKontrollierenPort);
  private readonly geraet = inject(GeraetPort);

  readonly einlaesse = new Abfrage<readonly Einlass[]>();

  private readonly _ton = signal(true);
  /** Gilt für die Kamera und den Scanner. */
  readonly ton = this._ton.asReadonly();

  private readonly entwerten = new Vorgang();
  private letzte: Promise<unknown> = Promise.resolve();

  ladeEinlassAnzeigen(): Promise<void> {
    return this.einlaesse.laden(() => this.port.einlassAnzeigen());
  }

  tonSchalten(): void {
    this._ton.update((an) => !an);
  }

  tonVorbereiten(): void {
    this.geraet.tonVorbereiten();
  }

  signalGeben(zutritt: boolean): void {
    this.geraet.signalGeben(zutritt, this._ton());
  }

  /** Prüft eine Kinokarte nach der anderen, keine geht verloren. Liefert den Grund, wenn es keinen Zutritt gibt. */
  kinokarteEntwerten(
    kartennummer: Kartennummer,
    vorstellungId: VorstellungId,
  ): Promise<Fehlerart | undefined> {
    const pruefung = this.letzte.then(async () => {
      if (!moeglicheKartennummer(kartennummer)) {
        return 'KinokarteUnbekannt';
      }
      await this.entwerten.ausfuehren(() =>
        this.port.kinokarteEntwerten(kartennummer, vorstellungId),
      );
      return this.entwerten.fehler();
    });
    this.letzte = pruefung;
    return pruefung;
  }
}
