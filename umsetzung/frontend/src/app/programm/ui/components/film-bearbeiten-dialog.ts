import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { fehlerfokus, Feldfehler } from '../../../shared/ui/feldfehler';
import { Fehlerart } from '../../../shared/vorgang';
import { FilmKorrigieren } from '../../application/wochenplan-erstellen.port';
import {
  Altersfreigabe,
  ALTERSFREIGABEN,
  FilmAuswahl,
  Filmplakat,
  formatiereAltersfreigabe,
  istFilmplakatAdresse,
  laufzeitAusMinuten,
  sekundenVon,
  Werbespot,
} from '../../domain/film';
import { Abschnitt, FILM_BEARBEITEN_FEHLER, FILM_GESPEICHERT } from '../fehlertexte';

const werbespot = (titel = '', minuten: number | null = null, sekunden: number | null = 0) =>
  new FormGroup({
    titel: new FormControl(titel, { nonNullable: true }),
    minuten: new FormControl(minuten),
    sekunden: new FormControl(sekunden),
  });

type Feld = 'titel' | 'laufzeit' | 'filmplakat' | 'vorgabe';

/** Feld, an dem ein Fehler steht. Alle anderen stehen über dem Formular des Abschnitts. */
const FELD: Readonly<Record<string, Feld>> = {
  FilmtitelFehlt: 'titel',
  UngueltigeLaufzeit: 'laufzeit',
  laufzeitKeineGanzeZahl: 'laufzeit',
  filmplakatUngueltig: 'filmplakat',
  verleihvorgabeFehlt: 'vorgabe',
};

interface Spotfehler {
  readonly titel?: string;
  readonly dauer?: string;
}

/** Dialog für FilmKorrigieren, FilmplakatZuordnen, VerleihvorgabeErfassen und WerbungZuordnen. Jeder Abschnitt wird für sich gespeichert, der Dialog bleibt dabei offen. */
@Component({
  selector: 'app-film-bearbeiten-dialog',
  imports: [
    Dialog,
    Fehlermeldung,
    Feldfehler,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
  ],
  templateUrl: './film-bearbeiten-dialog.html',
  styles: `
    h3 {
      margin: 1.5rem 0 1rem;
      font: var(--mat-sys-title-medium);
    }
    /* Bleibt für Screenreader im Dokument, soll leer aber keinen Abstand erzeugen. */
    [role='status']:empty {
      margin-top: -1rem;
    }
    .gespeichert {
      margin: 0;
      padding: 0.75rem 1rem;
      border-radius: var(--mat-sys-corner-medium);
      color: var(--mat-sys-on-primary-container);
      background: var(--mat-sys-primary-container);
    }
    .spot {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr auto;
      gap: 0.5rem;
      align-items: start;
    }
    @media (max-width: 40rem) {
      .spot {
        grid-template-columns: 1fr 1fr auto;

        > :first-child {
          grid-column: 1 / -1;
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmBearbeitenDialog {
  readonly laedt = input(false);
  readonly fehler = input<Fehlerart | undefined>();

  /** Jedes Absenden, ein alter Fehler gilt dann nicht mehr. */
  readonly abgesendet = output<void>();
  readonly korrigieren = output<FilmKorrigieren>();
  /** Ohne Filmplakat wird das bisherige entfernt. */
  readonly filmplakatZuordnen = output<Filmplakat | undefined>();
  readonly verleihvorgabeErfassen = output<string>();
  readonly werbungZuordnen = output<readonly Werbespot[]>();

  private readonly injector = inject(Injector);

  protected readonly texte = FILM_BEARBEITEN_FEHLER;
  protected readonly altersfreigaben = ALTERSFREIGABEN;
  protected readonly formatiere = formatiereAltersfreigabe;
  protected readonly film = signal<FilmAuswahl | undefined>(undefined);
  protected readonly abschnitt = signal<Abschnitt>('angaben');
  /** Bestätigung im zuletzt gespeicherten Abschnitt. */
  protected readonly gespeichert = signal<Abschnitt | undefined>(undefined);
  protected readonly bestaetigung = FILM_GESPEICHERT;
  private ausloeser: Element | null = null;
  private readonly eingabefehler = signal<Fehlerart | undefined>(undefined);
  private readonly angezeigt = computed(() => {
    const fehler = this.eingabefehler() ?? this.fehler();
    // „Eingabe“ meint sonst die Werbespots.
    return fehler === 'Eingabe' && this.abschnitt() === 'filmplakat'
      ? 'filmplakatUngueltig'
      : fehler;
  });
  protected readonly feldfehler = computed<Partial<Record<Feld, string>>>(() => {
    const fehler = this.angezeigt();
    const feld = fehler && FELD[fehler];
    return feld
      ? { [feld]: FILM_BEARBEITEN_FEHLER[fehler as keyof typeof FILM_BEARBEITEN_FEHLER] }
      : {};
  });
  protected readonly uebrigerFehler = computed(() => {
    const fehler = this.angezeigt();
    return fehler && FELD[fehler] ? undefined : fehler;
  });
  /** Je Werbespot, in der Reihenfolge der Zeilen. */
  protected readonly spotfehler = signal<readonly Spotfehler[]>([]);
  private readonly fokussiereFehler = fehlerfokus();
  private readonly dialog = viewChild.required(Dialog);

  protected readonly angaben = new FormGroup({
    titel: new FormControl('', { nonNullable: true }),
    laufzeit: new FormControl<number | null>(null),
    altersfreigabe: new FormControl<Altersfreigabe>('FSK0', { nonNullable: true }),
  });
  protected readonly filmplakat = new FormControl('', { nonNullable: true });
  protected readonly vorgabe = new FormControl('', { nonNullable: true });
  protected readonly werbung = new FormGroup({
    spots: new FormArray<ReturnType<typeof werbespot>>([]),
  });

  constructor() {
    effect(() => {
      if (this.fehler()) {
        this.fokussiereFehler();
      }
    });
  }

  oeffnen(film: FilmAuswahl): void {
    this.film.set(film);
    this.gespeichert.set(undefined);
    this.spotfehler.set([]);
    this.eingabefehler.set(undefined);
    this.angaben.setValue({
      titel: film.titel,
      laufzeit: sekundenVon(film.laufzeit) / 60,
      altersfreigabe: film.altersfreigabe,
    });
    this.filmplakat.setValue(film.filmplakat?.adresse ?? '');
    this.vorgabe.reset();
    this.werbung.setControl(
      'spots',
      new FormArray(
        film.werbung.map(({ titel, dauer }) => {
          const sekunden = sekundenVon(dauer);
          return werbespot(titel, Math.floor(sekunden / 60), sekunden % 60);
        }),
      ),
    );
    this.dialog().oeffnen();
  }

  /** Eingaben in den anderen Abschnitten bleiben stehen. */
  bestaetigen(abschnitt: Abschnitt): void {
    this.gespeichert.set(abschnitt);
    if (abschnitt === 'angaben') {
      const { titel } = this.angaben.getRawValue();
      this.film.update((film) => film && { ...film, titel });
    } else if (abschnitt === 'verleihvorgabe') {
      this.vorgabe.reset();
    }
    // Der Knopf war beim Speichern gesperrt und hat dabei den Fokus verloren.
    const ausloeser = this.ausloeser;
    if (ausloeser instanceof HTMLElement) {
      afterNextRender({ write: () => ausloeser.focus() }, { injector: this.injector });
    }
  }

  schliessen(): void {
    this.dialog().schliessen();
  }

  protected spotHinzufuegen(): void {
    this.werbung.controls.spots.push(werbespot());
  }

  protected spotEntfernen(index: number): void {
    this.werbung.controls.spots.removeAt(index);
    // Die Texte gehören zu den bisherigen Zeilen.
    this.spotfehler.set([]);
  }

  protected angabenSpeichern(): void {
    const { titel, laufzeit, altersfreigabe } = this.angaben.getRawValue();
    this.beginne(
      'angaben',
      laufzeit === null || !Number.isInteger(laufzeit) ? 'laufzeitKeineGanzeZahl' : undefined,
      () =>
        this.korrigieren.emit({
          titel,
          laufzeit: laufzeitAusMinuten(laufzeit ?? 0),
          altersfreigabe,
        }),
    );
  }

  protected filmplakatSpeichern(): void {
    const adresse = this.filmplakat.value.trim();
    const gueltig = !adresse || istFilmplakatAdresse(adresse);
    this.beginne('filmplakat', gueltig ? undefined : 'filmplakatUngueltig', () =>
      this.filmplakatZuordnen.emit(adresse ? { adresse } : undefined),
    );
  }

  protected vorgabeSpeichern(): void {
    const vorgabe = this.vorgabe.value.trim();
    this.beginne('verleihvorgabe', vorgabe ? undefined : 'verleihvorgabeFehlt', () =>
      this.verleihvorgabeErfassen.emit(vorgabe),
    );
  }

  protected werbungSpeichern(): void {
    const spots = this.werbung.getRawValue().spots.map(({ titel, minuten, sekunden }) => ({
      titel: titel.trim(),
      sekunden: (minuten ?? 0) * 60 + (sekunden ?? 0),
    }));
    this.beginne('werbung', undefined, () => {
      const fehler = spots.map(pruefeSpot);
      this.spotfehler.set(fehler);
      if (fehler.some((f) => f.titel || f.dauer)) {
        this.fokussiereFehler();
      } else {
        this.werbungZuordnen.emit(
          spots.map((s) => ({ titel: s.titel, dauer: `PT${s.sekunden}S` })),
        );
      }
    });
  }

  private beginne(abschnitt: Abschnitt, fehler: Fehlerart | undefined, senden: () => void): void {
    this.abgesendet.emit();
    this.abschnitt.set(abschnitt);
    this.gespeichert.set(undefined);
    this.ausloeser = document.activeElement;
    this.eingabefehler.set(fehler);
    this.spotfehler.set([]);
    if (fehler) {
      this.fokussiereFehler();
    } else {
      senden();
    }
  }
}

function pruefeSpot({ titel, sekunden }: { titel: string; sekunden: number }): Spotfehler {
  return {
    titel: titel ? undefined : FILM_BEARBEITEN_FEHLER.WerbespotTitelFehlt,
    dauer:
      Number.isInteger(sekunden) && sekunden > 0
        ? undefined
        : FILM_BEARBEITEN_FEHLER.WerbespotDauerFehlt,
  };
}
