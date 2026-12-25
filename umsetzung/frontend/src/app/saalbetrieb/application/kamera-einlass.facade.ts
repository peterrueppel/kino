import { DestroyRef, inject, Injectable, signal } from '@angular/core';

import { Fehlerart } from '../../shared/vorgang';
import { Kartennummer, VorstellungId } from '../domain/ablauf';
import { EinlassKontrollierenFacade } from './einlass-kontrollieren.facade';
import { GeraetPort, Kamera, KameraFehler, KameraStoerung } from './geraet.port';

/** So lange muss eine geprüfte Kinokarte aus dem Bild sein, bevor sie wieder zählt. */
const WIEDER_NACH_MS = 3000;
const ZUTRITT_SICHTBAR_MS = 2500;

export type Scan =
  | { readonly art: 'bereit' }
  | { readonly art: 'prueft' | 'zutritt'; readonly kartennummer: Kartennummer }
  | { readonly art: 'abgelehnt'; readonly kartennummer: Kartennummer; readonly fehler: Fehlerart };

const BEREIT: Scan = { art: 'bereit' };

/** Einlass mit der Kamera. Nach „Zutritt“ geht es von selbst weiter, sonst erst auf Knopfdruck. */
@Injectable()
export class KameraEinlassFacade {
  private readonly geraet = inject(GeraetPort);
  private readonly einlass = inject(EinlassKontrollierenFacade);

  private readonly _kamera = signal<Kamera | undefined>(undefined);
  private readonly _fehler = signal<KameraFehler | undefined>(undefined);
  private readonly _scan = signal<Scan>(BEREIT);
  private readonly _ton = signal(true);
  private readonly _licht = signal(false);

  /** Läuft, solange sie da ist. */
  readonly kamera = this._kamera.asReadonly();
  readonly fehler = this._fehler.asReadonly();
  readonly scan = this._scan.asReadonly();
  readonly ton = this._ton.asReadonly();
  readonly licht = this._licht.asReadonly();

  private vorstellungId: VorstellungId = '';
  /** Geprüfte Kinokarten und wann sie zuletzt im Bild waren. */
  private readonly gesehen = new Map<Kartennummer, number>();
  private ausblenden: ReturnType<typeof setTimeout> | undefined;
  private oeffnet = false;
  private verlassen = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.verlassen = true;
      this.beenden();
    });
  }

  async starten(vorstellungId: VorstellungId): Promise<void> {
    if (this.oeffnet || this._kamera()) {
      return;
    }
    this.oeffnet = true;
    this._fehler.set(undefined);
    try {
      const kamera = await this.geraet.kameraOeffnen();
      if (this.verlassen) {
        kamera.schliessen();
        return;
      }
      this.vorstellungId = vorstellungId;
      this._kamera.set(kamera);
    } catch (ursache) {
      this._fehler.set(ursache instanceof KameraStoerung ? ursache.art : 'KameraBelegt');
    } finally {
      this.oeffnet = false;
    }
  }

  lesen(bild: HTMLVideoElement): void {
    this._kamera()?.lesen(
      bild,
      (text) => void this.gelesen(text.trim()),
      () => {
        this.beenden();
        this._fehler.set('KameraBelegt');
      },
    );
  }

  weiter(): void {
    clearTimeout(this.ausblenden);
    this._scan.set(BEREIT);
  }

  beenden(): void {
    this._kamera()?.schliessen();
    this._kamera.set(undefined);
    this._licht.set(false);
    this.gesehen.clear();
    this.weiter();
  }

  fehlerVerwerfen(): void {
    this._fehler.set(undefined);
  }

  tonSchalten(): void {
    this._ton.update((an) => !an);
  }

  async lichtSchalten(): Promise<void> {
    const an = !this._licht();
    try {
      await this._kamera()?.lichtSchalten(an);
      this._licht.set(an);
    } catch {
      // Das Gerät weigert sich, der Knopf zeigt weiter den wahren Stand.
    }
  }

  private async gelesen(kartennummer: Kartennummer): Promise<void> {
    if (!kartennummer) {
      return;
    }
    const jetzt = performance.now();
    if (jetzt - (this.gesehen.get(kartennummer) ?? -Infinity) < WIEDER_NACH_MS) {
      this.gesehen.set(kartennummer, jetzt);
      return;
    }
    const { art } = this._scan();
    if (art === 'prueft' || art === 'abgelehnt') {
      return;
    }
    clearTimeout(this.ausblenden);
    this.gesehen.set(kartennummer, jetzt);
    this._scan.set({ art: 'prueft', kartennummer });
    const kamera = this._kamera();
    const fehler = await this.einlass.kinokarteEntwerten(kartennummer, this.vorstellungId);
    if (kamera !== this._kamera()) {
      return;
    }
    this.geraet.signalGeben(!fehler, this._ton());
    if (fehler) {
      if (fehler === 'technisch') {
        // Nicht geprüft, also darf sie sofort noch einmal.
        this.gesehen.delete(kartennummer);
      }
      this._scan.set({ art: 'abgelehnt', kartennummer, fehler });
    } else {
      this._scan.set({ art: 'zutritt', kartennummer });
      this.ausblenden = setTimeout(() => this._scan.set(BEREIT), ZUTRITT_SICHTBAR_MS);
    }
  }
}
