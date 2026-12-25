import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import qrcode from 'qrcode-generator';

const RAND = 4;

/** Text als QR-Code, immer dunkel auf weiß, damit ihn jeder Scanner lesen kann. */
@Component({
  selector: 'app-qr-code',
  template: `
    <svg role="img" [attr.aria-label]="'QR-Code ' + text()" [attr.viewBox]="bild().ausschnitt">
      <rect width="100%" height="100%" fill="#fff" />
      <path [attr.d]="bild().pfad" fill="#000" />
    </svg>
  `,
  styles: `
    svg {
      display: block;
      width: 10rem;
      height: 10rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QrCode {
  readonly text = input.required<string>();

  protected readonly bild = computed(() => {
    const code = qrcode(0, 'M');
    code.addData(this.text());
    code.make();
    const groesse = code.getModuleCount();
    let pfad = '';
    for (let zeile = 0; zeile < groesse; zeile++) {
      for (let spalte = 0; spalte < groesse; spalte++) {
        if (code.isDark(zeile, spalte)) {
          pfad += `M${spalte + RAND} ${zeile + RAND}h1v1h-1z`;
        }
      }
    }
    const breite = groesse + 2 * RAND;
    return { pfad, ausschnitt: `0 0 ${breite} ${breite}` };
  });
}
