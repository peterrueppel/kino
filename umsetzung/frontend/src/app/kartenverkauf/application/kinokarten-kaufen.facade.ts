import { inject, Injectable } from '@angular/core';

import { Abfrage, fehlerart, Vorgang } from '../../shared/vorgang';
import { Tag } from '../../shared/zeit';
import {
  Auftragsnummer,
  Belegungsplan,
  KinokarteAnsicht,
  ReservierungAnsicht,
  ReservierungId,
  Sitzplatz,
  Vertriebsweg,
  VorstellungId,
  VorstellungZumVerkauf,
} from '../domain/verkauf';
import { GemerkteAuftragsnummerPort } from './gemerkte-auftragsnummer.port';
import {
  KaufAbschliessen,
  KinokartenKaufenPort,
  KinokartenZurueckgeben,
} from './kinokarten-kaufen.port';

@Injectable()
export class KinokartenKaufenFacade {
  private readonly port = inject(KinokartenKaufenPort);
  private readonly gemerkt = inject(GemerkteAuftragsnummerPort);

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

  /** Online wird die gefundene Auftragsnummer gemerkt. An der Kasse nicht, dort wechselt die Kundschaft. */
  ladeKinokartenAnzeigen(
    auftragsnummer: Auftragsnummer,
    vertriebsweg: Vertriebsweg,
  ): Promise<void> {
    return this.kinokarten.laden(async () => {
      try {
        const kinokarten = await this.port.kinokartenAnzeigen(auftragsnummer);
        this.merke(auftragsnummer, vertriebsweg);
        return kinokarten;
      } catch (fehler) {
        if (
          fehlerart(fehler) === 'AuftragUnbekannt' &&
          this.gemerkteAuftragsnummer(vertriebsweg) === auftragsnummer
        ) {
          this.gemerkt.vergessen();
        }
        throw fehler;
      }
    });
  }

  gemerkteAuftragsnummer(vertriebsweg: Vertriebsweg): Auftragsnummer | undefined {
    return vertriebsweg === 'ONLINE' ? this.gemerkt.lesen() : undefined;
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
    const kauf = await this.kauf.ausfuehren(() =>
      this.port.kaufAbschliessen(vorstellungId, command),
    );
    if (kauf) {
      this.merke(kauf.wert, command.vertriebsweg);
    }
    return kauf?.wert;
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

  private merke(auftragsnummer: Auftragsnummer, vertriebsweg: Vertriebsweg): void {
    if (vertriebsweg === 'ONLINE') {
      this.gemerkt.merken(auftragsnummer);
    }
  }
}
