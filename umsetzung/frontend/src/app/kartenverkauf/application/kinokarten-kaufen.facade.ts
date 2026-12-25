import { inject, Injectable } from '@angular/core';

import { Abfrage, Vorgang } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import {
  Auftragsnummer,
  Belegungsplan,
  KinokarteAnsicht,
  ReservierungAnsicht,
  ReservierungId,
  Sitzplatz,
  VorstellungId,
  VorstellungZumVerkauf,
} from '../domain/verkauf';
import {
  KaufAbschliessen,
  KinokartenKaufenPort,
  KinokartenZurueckgeben,
} from './kinokarten-kaufen.port';

@Injectable()
export class KinokartenKaufenFacade {
  private readonly port = inject(KinokartenKaufenPort);

  readonly vorstellungen = new Abfrage<readonly VorstellungZumVerkauf[]>();
  readonly belegungsplan = new Abfrage<Belegungsplan>();
  readonly kinokarten = new Abfrage<readonly KinokarteAnsicht[]>();
  readonly vorschlag = new Vorgang();
  readonly kauf = new Vorgang();
  readonly rueckgabe = new Vorgang();

  ladeVorstellungenZumVerkaufAnzeigen(tag: Tag): Promise<void> {
    return this.vorstellungen.laden(() => this.port.vorstellungenZumVerkaufAnzeigen(tag));
  }

  ladeBelegungsplanAnzeigen(vorstellungId: VorstellungId): Promise<void> {
    return this.belegungsplan.laden(() => this.port.belegungsplanAnzeigen(vorstellungId));
  }

  ladeKinokartenAnzeigen(auftragsnummer: Auftragsnummer): Promise<void> {
    return this.kinokarten.laden(() => this.port.kinokartenAnzeigen(auftragsnummer));
  }

  async plaetzeVorschlagen(
    vorstellungId: VorstellungId,
    anzahl: number,
  ): Promise<readonly Sitzplatz[] | undefined> {
    return (
      await this.vorschlag.ausfuehren(() => this.port.plaetzeVorschlagen(vorstellungId, anzahl))
    )?.wert;
  }

  async sitzplaetzeReservieren(
    vorstellungId: VorstellungId,
    sitzplaetze: readonly Sitzplatz[],
  ): Promise<ReservierungAnsicht | undefined> {
    return (
      await this.kauf.ausfuehren(() => this.port.sitzplaetzeReservieren(vorstellungId, sitzplaetze))
    )?.wert;
  }

  async kaufAbschliessen(
    vorstellungId: VorstellungId,
    command: KaufAbschliessen,
  ): Promise<Auftragsnummer | undefined> {
    return (await this.kauf.ausfuehren(() => this.port.kaufAbschliessen(vorstellungId, command)))
      ?.wert;
  }

  async kaufAbbrechen(
    vorstellungId: VorstellungId,
    reservierungId: ReservierungId,
  ): Promise<boolean> {
    return !!(await this.kauf.ausfuehren(() =>
      this.port.kaufAbbrechen(vorstellungId, reservierungId),
    ));
  }

  async kinokartenZurueckgeben(
    vorstellungId: VorstellungId,
    command: KinokartenZurueckgeben,
  ): Promise<boolean> {
    return !!(await this.rueckgabe.ausfuehren(() =>
      this.port.kinokartenZurueckgeben(vorstellungId, command),
    ));
  }
}
