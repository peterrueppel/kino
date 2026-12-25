/** Gründe aus konzeption/ux/saalbetrieb/kinokarte-entwerten.md, warum die Kamera nicht läuft. */
export type KameraFehler =
  'KameraNichtErlaubt' | 'KameraOhneHttps' | 'KameraFehlt' | 'KameraBelegt';

export class KameraStoerung extends Error {
  constructor(readonly art: KameraFehler) {
    super(art);
  }
}

/** Eine laufende Kamera. */
export interface Kamera {
  readonly aufnahme: MediaStream;
  readonly hatLicht: boolean;
  /** Meldet jeden QR-Code, der im gezeigten Bild zu sehen ist, solange er zu sehen ist. */
  lesen(bild: HTMLVideoElement, gelesen: (text: string) => void, abgebrochen: () => void): void;
  lichtSchalten(an: boolean): Promise<void>;
  schliessen(): void;
}

/** Das Gerät des Einlassers. */
export abstract class GeraetPort {
  /** Bereitet auch den Ton vor, deshalb nur nach einem Tippen aufrufen. Scheitert mit KameraStoerung. */
  abstract kameraOeffnen(): Promise<Kamera>;
  /** Nur nach einer Eingabe aufrufen, sonst bleibt der Ton stumm. */
  abstract tonVorbereiten(): void;
  /** Ton und Vibration zu einem Ergebnis. */
  abstract signalGeben(zutritt: boolean, mitTon: boolean): void;
}
