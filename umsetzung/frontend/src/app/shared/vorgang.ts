import { signal } from '@angular/core';

import { leseProblemDetails } from './problem-details';

/** Name des fachlichen Fehlers aus dem Modell, „Eingabe“ bei ungültigen Angaben, sonst „technisch“. */
export type Fehlerart = string;

const FACHLICH = /^urn:problem:[a-z]+:([a-z-]+)$/;

/** urn:problem:kartenverkauf:sitzplatz-bereits-vergeben wird zu SitzplatzBereitsVergeben. */
export function fehlerart(fehler: unknown): Fehlerart {
  const type = leseProblemDetails(fehler)?.type ?? '';
  if (type === 'urn:problem:validation') {
    return 'Eingabe';
  }
  const name = FACHLICH.exec(type)?.[1];
  return name
    ? name.replace(/(^|-)([a-z])/g, (_, __, buchstabe: string) => buchstabe.toUpperCase())
    : 'technisch';
}

/** Zustand eines Commands: läuft gerade, letzter Fehler. Während eines Laufs wird nicht noch einmal gesendet. */
export class Vorgang {
  private readonly _laedt = signal(false);
  private readonly _fehler = signal<Fehlerart | undefined>(undefined);

  readonly laedt = this._laedt.asReadonly();
  readonly fehler = this._fehler.asReadonly();

  /** Liefert das Ergebnis oder undefined, wenn der Vorgang gescheitert ist. */
  async ausfuehren<T>(aktion: () => Promise<T>): Promise<{ readonly wert: T } | undefined> {
    if (this._laedt()) {
      return undefined;
    }
    this._laedt.set(true);
    this._fehler.set(undefined);
    try {
      return { wert: await aktion() };
    } catch (fehler) {
      this._fehler.set(fehlerart(fehler));
      return undefined;
    } finally {
      this._laedt.set(false);
    }
  }

  fehlerVerwerfen(): void {
    this._fehler.set(undefined);
  }
}

/** Zustand einer Query. Bisherige Daten bleiben beim Laden stehen, es zählt nur das zuletzt begonnene Laden. */
export class Abfrage<T> {
  private readonly _daten = signal<T | undefined>(undefined);
  private readonly _laedt = signal(false);
  private readonly _fehler = signal<Fehlerart | undefined>(undefined);
  private letztesLaden = 0;

  readonly daten = this._daten.asReadonly();
  readonly laedt = this._laedt.asReadonly();
  readonly fehler = this._fehler.asReadonly();

  async laden(aktion: () => Promise<T>): Promise<void> {
    const laden = ++this.letztesLaden;
    this._laedt.set(true);
    this._fehler.set(undefined);
    let daten: T | undefined;
    let fehler: Fehlerart | undefined;
    try {
      daten = await aktion();
    } catch (ursache) {
      fehler = fehlerart(ursache);
    }
    if (laden === this.letztesLaden) {
      this._daten.set(daten);
      this._fehler.set(fehler);
      this._laedt.set(false);
    }
  }

  /** Ohne gültige Angaben gibt es nichts zu zeigen, auch nicht das Ergebnis eines laufenden Ladens. */
  verwerfen(): void {
    this.letztesLaden++;
    this._daten.set(undefined);
    this._fehler.set(undefined);
    this._laedt.set(false);
  }
}
