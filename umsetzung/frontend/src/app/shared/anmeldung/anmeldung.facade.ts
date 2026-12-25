import { computed, inject, Injectable, signal } from '@angular/core';

import { Vorgang } from '../vorgang';
import { Anmeldung, AnmeldungPort } from './anmeldung.port';
import { istErlaubt, PERSONALSEITEN } from './personalseiten';

const NIEMAND: Anmeldung = { rollen: [] };
const FUER_ALLE = '/programm/wochenplan';

/** Wer angemeldet ist, für Navigation und Zugang. */
@Injectable({ providedIn: 'root' })
export class AnmeldungFacade {
  private readonly port = inject(AnmeldungPort);
  private readonly anmeldung = signal(NIEMAND);
  private readonly _abgelaufen = signal(false);
  private geladen = false;

  readonly anmelden = new Vorgang();
  readonly abmelden = new Vorgang();

  readonly rollen = computed(() => this.anmeldung().rollen);
  readonly benutzername = computed(() => this.anmeldung().benutzername);
  readonly angemeldet = computed(() => this.benutzername() !== undefined);
  /** Die Anmeldung endete, ohne dass sich jemand abgemeldet hat. */
  readonly abgelaufen = this._abgelaufen.asReadonly();
  readonly seiten = computed(() =>
    PERSONALSEITEN.filter((seite) => seite.rollen.some((rolle) => this.rollen().includes(rolle))),
  );
  readonly einstieg = computed(() => this.seiten().at(0)?.pfad ?? FUER_ALLE);

  /** Fragt einmal nach, ob noch eine Anmeldung besteht, z. B. nach dem Neuladen der Seite. */
  async stelleFest(): Promise<void> {
    if (!this.geladen) {
      try {
        await this.lade();
      } catch {
        // Gilt als nicht angemeldet. Der nächste Aufruf fragt wieder nach.
      }
    }
  }

  darf(adresse: string): boolean {
    return istErlaubt(adresse, this.rollen());
  }

  /** @returns ob die Anmeldung gelungen ist */
  async melde(benutzername: string, passwort: string): Promise<boolean> {
    const ergebnis = await this.anmelden.ausfuehren(async () => {
      await this.port.anmelden(benutzername, passwort);
      await this.lade();
    });
    if (ergebnis) {
      this._abgelaufen.set(false);
    }
    return !!ergebnis;
  }

  /** @returns ob die Abmeldung gelungen ist */
  async meldeAb(): Promise<boolean> {
    const ergebnis = await this.abmelden.ausfuehren(() => this.port.abmelden());
    if (!ergebnis) {
      return false;
    }
    this.anmeldung.set(NIEMAND);
    // Holt auch das Token für die nächste Anmeldung.
    this.geladen = false;
    await this.stelleFest();
    return true;
  }

  /** @returns ob bis eben jemand angemeldet war */
  laufeAb(): boolean {
    const warAngemeldet = this.angemeldet();
    if (warAngemeldet) {
      this.anmeldung.set(NIEMAND);
      this._abgelaufen.set(true);
    }
    return warAngemeldet;
  }

  private async lade(): Promise<void> {
    this.anmeldung.set(await this.port.anzeigen());
    this.geladen = true;
  }
}
