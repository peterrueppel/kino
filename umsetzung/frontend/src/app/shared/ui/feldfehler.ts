import { afterNextRender, Directive, ElementRef, inject, Injector, input } from '@angular/core';
import { MatInput } from '@angular/material/input';

/**
 * Kennzeichnet ein Feld als fehlerhaft, solange ein Text gesetzt ist. Den Text zeigt ein mat-error daneben, Material
 * verknüpft beide. Ohne Text gilt das Feld nie als fehlerhaft, auch nicht beim Verlassen.
 */
@Directive({ selector: '[matInput][appFeldfehler], [matNativeControl][appFeldfehler]' })
export class Feldfehler {
  readonly appFeldfehler = input.required<string | undefined>();

  constructor() {
    inject(MatInput).errorStateMatcher = { isErrorState: () => !!this.appFeldfehler() };
  }
}

/** Liefert eine Funktion, die nach dem nächsten Zeichnen das erste fehlerhafte Feld der Komponente fokussiert. */
export function fehlerfokus(): () => void {
  const element: HTMLElement = inject(ElementRef).nativeElement;
  const injector = inject(Injector);
  return () =>
    afterNextRender(
      {
        write: () =>
          element
            .querySelector('.mat-form-field-invalid')
            ?.querySelector<HTMLElement>('input, select, textarea')
            ?.focus(),
      },
      { injector },
    );
}
