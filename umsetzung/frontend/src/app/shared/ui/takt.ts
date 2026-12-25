import { DestroyRef, inject, Signal, signal } from '@angular/core';

const TAKT_MS = 10_000;

/** Uhr des Browsers in Millisekunden, die auf einer offenen Seite alle 10 Sekunden weiterrückt. */
export function jetztImTakt(): Signal<number> {
  const jetzt = signal(Date.now());
  const takt = setInterval(() => jetzt.set(Date.now()), TAKT_MS);
  inject(DestroyRef).onDestroy(() => clearInterval(takt));
  return jetzt.asReadonly();
}
