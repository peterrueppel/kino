import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';

import { FilmAnlegenFehler } from '../../application/wochenplan-erstellen.facade';
import { FilmAnlegen } from '../../application/wochenplan-erstellen.port';
import {
  Altersfreigabe,
  ALTERSFREIGABEN,
  erfuelltInv1Laufzeit,
  erfuelltInv2Filmtitel,
  formatiereLaufzeit,
  HOECHSTE_LAUFZEIT_MINUTEN,
  laufzeitAusMinuten,
} from '../../domain/film';
import { FEHLERTEXTE } from '../fehlertexte';

interface Eingabefehler {
  readonly titel?: string;
  readonly laufzeit?: string;
  readonly altersfreigabe?: string;
}

/** Dialog „Neuer Film“ für die Operation FilmAnlegen. */
@Component({
  selector: 'app-film-anlegen-form',
  imports: [
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    MatRadioButton,
    MatRadioGroup,
    ReactiveFormsModule,
  ],
  templateUrl: './film-anlegen-form.html',
  styleUrl: './film-anlegen-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmAnlegenForm {
  readonly laedt = input(false);
  readonly fehler = input<FilmAnlegenFehler | undefined>(undefined);

  /** Jedes Absenden, auch eines mit ungültigen Eingaben. */
  readonly abgesendet = output<void>();
  readonly filmAnlegen = output<FilmAnlegen>();
  readonly geschlossen = output<void>();

  private readonly injector = inject(Injector);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly titelFeld = viewChild.required<ElementRef<HTMLInputElement>>('titelFeld');
  private readonly laufzeitFeld = viewChild.required<ElementRef<HTMLInputElement>>('laufzeitFeld');
  private readonly altersfreigabeAuswahl = viewChild.required<
    MatRadioGroup,
    ElementRef<HTMLElement>
  >('altersfreigabeAuswahl', { read: ElementRef });
  private readonly erneutKnopf = viewChild<MatButton, ElementRef<HTMLButtonElement>>(
    'erneutKnopf',
    {
      read: ElementRef,
    },
  );

  protected readonly altersfreigaben = ALTERSFREIGABEN;
  protected readonly texte = FEHLERTEXTE;

  protected readonly form = new FormGroup({
    titel: new FormControl('', { nonNullable: true }),
    laufzeit: new FormControl<number | null>(null),
    altersfreigabe: new FormControl<Altersfreigabe | null>(null),
  });

  private readonly eingabefehler = signal<Eingabefehler>({});

  /** Unterscheidet das eigene Schließen von dem des Browsers. */
  private selbstGeschlossen = false;

  protected readonly titelFehler = computed(
    () =>
      this.eingabefehler().titel ??
      (this.fehler() === 'FilmtitelFehlt' ? FEHLERTEXTE.FilmtitelFehlt : undefined),
  );
  protected readonly laufzeitFehler = computed(
    () =>
      this.eingabefehler().laufzeit ??
      (this.fehler() === 'UngueltigeLaufzeit' ? FEHLERTEXTE.UngueltigeLaufzeit : undefined),
  );
  protected readonly altersfreigabeFehler = computed(() => this.eingabefehler().altersfreigabe);

  /** Felder gelten nach den eigenen Prüfungen beim Absenden als fehlerhaft, nicht schon beim Verlassen. */
  protected readonly titelStatus: ErrorStateMatcher = { isErrorState: () => !!this.titelFehler() };
  protected readonly laufzeitStatus: ErrorStateMatcher = {
    isErrorState: () => !!this.laufzeitFehler(),
  };

  private readonly laufzeitEingabe = toSignal(this.form.controls.laufzeit.valueChanges);

  protected readonly laufzeitHilfe = computed(() => {
    const minuten = this.laufzeitEingabe();
    return typeof minuten === 'number' && Number.isInteger(minuten) && erfuelltInv1Laufzeit(minuten)
      ? `entspricht ${formatiereLaufzeit(minuten)}`
      : `Höchstens ${HOECHSTE_LAUFZEIT_MINUTEN} Minuten`;
  });

  constructor() {
    // Antwort des Backends: Fokus auf das betroffene Feld bzw. auf „Erneut versuchen“.
    effect(() => {
      const fehler = this.fehler();
      if (fehler === 'FilmtitelFehlt') {
        this.fokussiere(() => this.titelFeld().nativeElement);
      } else if (fehler === 'UngueltigeLaufzeit') {
        this.fokussiere(() => this.laufzeitFeld().nativeElement);
      } else if (fehler === 'technisch') {
        this.fokussiere(() => this.erneutKnopf()?.nativeElement);
      }
    });
  }

  /** Öffnet den Dialog mit leeren Eingaben. */
  oeffnen(): void {
    this.form.reset();
    this.eingabefehler.set({});
    this.selbstGeschlossen = false;
    this.dialog().nativeElement.showModal();
    this.titelFeld().nativeElement.focus();
  }

  schliessen(): void {
    this.selbstGeschlossen = true;
    this.dialog().nativeElement.close();
  }

  protected absenden(): void {
    if (this.laedt()) {
      return;
    }
    this.abgesendet.emit();

    const { titel, laufzeit, altersfreigabe } = this.form.getRawValue();
    const fehler: Eingabefehler = {
      titel: erfuelltInv2Filmtitel(titel) ? undefined : FEHLERTEXTE.FilmtitelFehlt,
      laufzeit: pruefeLaufzeit(laufzeit),
      altersfreigabe: altersfreigabe === null ? FEHLERTEXTE.altersfreigabeFehlt : undefined,
    };
    this.eingabefehler.set(fehler);

    if (fehler.titel) {
      this.fokussiere(() => this.titelFeld().nativeElement);
    } else if (fehler.laufzeit) {
      this.fokussiere(() => this.laufzeitFeld().nativeElement);
    } else if (fehler.altersfreigabe) {
      this.fokussiere(() => this.altersfreigabeAuswahl().nativeElement.querySelector('input'));
    } else if (laufzeit !== null && altersfreigabe !== null) {
      this.filmAnlegen.emit({ titel, laufzeit: laufzeitAusMinuten(laufzeit), altersfreigabe });
    }
  }

  /** Escape: Während des Anlegens kann der Kinomanager nur warten. */
  protected beimAbbruch(ereignis: Event): void {
    if (this.laedt()) {
      ereignis.preventDefault();
    }
  }

  protected beimSchliessen(): void {
    // Manche Browser schließen beim zweiten Escape trotz preventDefault.
    // Nach dem Erfolg kann laedt() noch true sein, weil die Eingabe erst beim Zeichnen folgt.
    if (this.laedt() && !this.selbstGeschlossen) {
      this.dialog().nativeElement.showModal();
    } else {
      this.geschlossen.emit();
    }
  }

  /** Erst nach dem Zeichnen, damit der verknüpfte Fehlertext schon da ist. */
  private fokussiere(element: () => HTMLElement | null | undefined): void {
    afterNextRender({ write: () => element()?.focus() }, { injector: this.injector });
  }
}

function pruefeLaufzeit(minuten: number | null): string | undefined {
  if (minuten === null || !Number.isInteger(minuten)) {
    return FEHLERTEXTE.laufzeitKeineGanzeZahl;
  }
  return erfuelltInv1Laufzeit(minuten) ? undefined : FEHLERTEXTE.UngueltigeLaufzeit;
}
