import decodeQR from 'qr/decode.js';

import { Kamera } from '../../application/geraet.port';

const ABSTAND_MS = 100;
const HOECHSTENS_PIXEL = 800;

/** Liest QR-Codes auf dem Gerät. Kein Bild verlässt es. */
export class BrowserKamera implements Kamera {
  readonly hatLicht: boolean;
  private readonly spur: MediaStreamTrack;
  private readonly ende = new AbortController();
  private bildschirmsperre: WakeLockSentinel | undefined;

  constructor(readonly aufnahme: MediaStream) {
    this.spur = aufnahme.getVideoTracks()[0];
    // Firefox kennt getCapabilities erst seit kurzem, torch fehlt in den Typen.
    const faehigkeiten = this.spur.getCapabilities?.() as { torch?: boolean } | undefined;
    this.hatLicht = faehigkeiten?.torch === true;
  }

  lesen(bild: HTMLVideoElement, gelesen: (text: string) => void, abgebrochen: () => void): void {
    const { signal } = this.ende;
    this.spur.addEventListener('ended', abgebrochen, { signal });
    void this.bildschirmAnlassen();
    // Der Browser hebt die Sperre auf, sobald die Seite in den Hintergrund geht.
    document.addEventListener('visibilitychange', () => void this.bildschirmAnlassen(), { signal });

    const flaeche = document.createElement('canvas');
    const stift = flaeche.getContext('2d', { willReadFrequently: true });
    const schauen = (): void => {
      if (signal.aborted || !stift) {
        return;
      }
      const text = leseQrCode(bild, flaeche, stift);
      if (text) {
        gelesen(text);
      }
      setTimeout(schauen, ABSTAND_MS);
    };
    schauen();
  }

  async lichtSchalten(an: boolean): Promise<void> {
    await this.spur.applyConstraints({ advanced: [{ torch: an } as MediaTrackConstraintSet] });
  }

  schliessen(): void {
    this.ende.abort();
    this.aufnahme.getTracks().forEach((spur) => spur.stop());
    void this.bildschirmsperre?.release();
  }

  private async bildschirmAnlassen(): Promise<void> {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') {
      return;
    }
    try {
      const sperre = await navigator.wakeLock.request('screen');
      if (this.ende.signal.aborted) {
        await sperre.release();
      } else {
        this.bildschirmsperre = sperre;
      }
    } catch {
      // Etwa bei schwachem Akku. Scannen geht trotzdem.
    }
  }
}

/** Liest nur das Quadrat in der Mitte, das der Einlasser auch sieht. */
function leseQrCode(
  bild: HTMLVideoElement,
  flaeche: HTMLCanvasElement,
  stift: CanvasRenderingContext2D,
): string | undefined {
  const { videoWidth: breite, videoHeight: hoehe } = bild;
  const kante = Math.min(breite, hoehe);
  if (kante === 0) {
    return undefined;
  }
  const ziel = Math.min(kante, HOECHSTENS_PIXEL);
  if (flaeche.width !== ziel) {
    flaeche.width = flaeche.height = ziel;
  }
  const links = (breite - kante) / 2;
  const oben = (hoehe - kante) / 2;
  stift.drawImage(bild, links, oben, kante, kante, 0, 0, ziel, ziel);
  try {
    return decodeQR(stift.getImageData(0, 0, ziel, ziel));
  } catch {
    // So meldet die Bibliothek, dass kein lesbarer QR-Code im Bild ist.
    return undefined;
  }
}
