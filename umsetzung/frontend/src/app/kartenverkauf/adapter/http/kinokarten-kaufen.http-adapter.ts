import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import {
  KaufAbschliessen,
  KinokartenKaufenPort,
  KinokartenZurueckgeben,
} from '../../application/kinokarten-kaufen.port';
import {
  Auftragsnummer,
  Belegungsplan,
  KinokarteAnsicht,
  ReservierungAnsicht,
  ReservierungId,
  Sitzplatz,
  VorstellungId,
  VorstellungZumVerkauf,
} from '../../domain/verkauf';
import type { components, paths } from './api';

type Schemas = components['schemas'];

const VORSTELLUNG = '/api/kartenverkauf/vorstellung/{id}';
const PFADE = {
  zumVerkauf: '/api/kartenverkauf/vorstellungen-zum-verkauf-anzeigen',
  belegungsplan: `${VORSTELLUNG}/belegungsplan-anzeigen`,
  vorschlagen: `${VORSTELLUNG}/plaetze-vorschlagen`,
  reservieren: `${VORSTELLUNG}/sitzplaetze-reservieren`,
  abschliessen: `${VORSTELLUNG}/kauf-abschliessen`,
  abbrechen: `${VORSTELLUNG}/kauf-abbrechen`,
  zurueckgeben: `${VORSTELLUNG}/kinokarten-zurueckgeben`,
  kinokarten: '/api/kartenverkauf/kinokarten-anzeigen',
} as const satisfies Record<string, keyof paths>;

@Injectable()
export class KinokartenKaufenHttpAdapter extends KinokartenKaufenPort {
  private readonly api = inject(Api);

  vorstellungenZumVerkaufAnzeigen(tag: Tag): Promise<readonly VorstellungZumVerkauf[]> {
    return this.api.hole<Schemas['VorstellungZumVerkauf'][]>(PFADE.zumVerkauf, { tag });
  }

  belegungsplanAnzeigen(vorstellungId: VorstellungId): Promise<Belegungsplan> {
    return this.api.hole<Schemas['Belegungsplan']>(PFADE.belegungsplan, {}, vorstellungId);
  }

  plaetzeVorschlagen(vorstellungId: VorstellungId, anzahl: number): Promise<readonly Sitzplatz[]> {
    return this.api.hole<Schemas['Sitzplatz'][]>(PFADE.vorschlagen, { anzahl }, vorstellungId);
  }

  async sitzplaetzeReservieren(
    vorstellungId: VorstellungId,
    sitzplaetze: readonly Sitzplatz[],
  ): Promise<ReservierungAnsicht> {
    const request: Schemas['SitzplaetzeReservierenRequest'] = { sitzplaetze: [...sitzplaetze] };
    return (
      await this.api.sende<{ result: Schemas['ReservierungAnsicht'] }>(
        PFADE.reservieren,
        request,
        vorstellungId,
      )
    ).result;
  }

  async kaufAbschliessen(
    vorstellungId: VorstellungId,
    command: KaufAbschliessen,
  ): Promise<Auftragsnummer> {
    const { email, ...rest } = command;
    const request: Schemas['KaufAbschliessenRequest'] = email
      ? { ...rest, email: { adresse: email } }
      : rest;
    return (await this.api.sende<{ result: string }>(PFADE.abschliessen, request, vorstellungId))
      .result;
  }

  kaufAbbrechen(vorstellungId: VorstellungId, reservierungId: ReservierungId): Promise<void> {
    const request: Schemas['KaufAbbrechenRequest'] = { reservierungId };
    return this.api.sende(PFADE.abbrechen, request, vorstellungId);
  }

  kinokartenAnzeigen(auftragsnummer: Auftragsnummer): Promise<readonly KinokarteAnsicht[]> {
    return this.api.hole<Schemas['KinokarteAnsicht'][]>(PFADE.kinokarten, { auftragsnummer });
  }

  kinokartenZurueckgeben(
    vorstellungId: VorstellungId,
    command: KinokartenZurueckgeben,
  ): Promise<void> {
    const request: Schemas['KinokartenZurueckgebenRequest'] = {
      ...command,
      kartennummern: [...command.kartennummern],
    };
    return this.api.sende(PFADE.zurueckgeben, request, vorstellungId);
  }
}
