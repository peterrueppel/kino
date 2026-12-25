import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';

let laufendeNummer = 0;

/** Modaler Dialog. Solange laedt gesetzt ist, lässt er sich nicht mit Escape schließen. */
@Component({
  selector: 'app-dialog',
  template: `
    <dialog
      #dialog
      [attr.aria-labelledby]="id"
      (cancel)="beimAbbruch($event)"
      (close)="geschlossen.emit()"
    >
      <h2 [id]="id">{{ titel() }}</h2>
      <ng-content />
    </dialog>
  `,
  styles: `
    dialog {
      width: min(var(--dialogbreite, 35rem), 94vw);
      padding: 1.5rem;
      border: 0;
      border-radius: var(--mat-sys-corner-extra-large);
      color: var(--mat-sys-on-surface);
      background: var(--mat-sys-surface-container-high);
      box-shadow: var(--mat-sys-level3);

      &::backdrop {
        background: rgb(0 0 0 / 40%);
      }
    }
    h2 {
      margin: 0 0 1.25rem;
      font: var(--mat-sys-headline-small);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dialog {
  readonly titel = input.required<string>();
  readonly laedt = input(false);
  readonly geschlossen = output<void>();

  protected readonly id = `dialog-${++laufendeNummer}`;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /** Der Browser setzt den Fokus auf das erste Bedienelement und gibt ihn beim Schließen zurück. */
  oeffnen(): void {
    this.dialog().nativeElement.showModal();
  }

  schliessen(): void {
    this.dialog().nativeElement.close();
  }

  protected beimAbbruch(ereignis: Event): void {
    if (this.laedt()) {
      ereignis.preventDefault();
    }
  }
}
