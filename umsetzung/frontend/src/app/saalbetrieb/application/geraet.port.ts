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

/** Das Handy des Einlassers. */
export abstract class GeraetPort {
  /** Nur nach einem Tippen aufrufen, sonst bleibt der Ton stumm. Scheitert mit KameraStoerung. */
  abstract kameraOeffnen(): Promise<Kamera>;
  /** Ton und Vibration zu einem Ergebnis. */
  abstract signalGeben(zutritt: boolean, mitTon: boolean): void;
}
