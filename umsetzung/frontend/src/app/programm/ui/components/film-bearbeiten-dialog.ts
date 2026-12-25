import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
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
import { FILM_BEARBEITEN_FEHLER } from '../fehlertexte';

const werbespot = (titel = '', minuten: number | null = null, sekunden: number | null = 0) =>
  new FormGroup({
    titel: new FormControl(titel, { nonNullable: true }),
    minuten: new FormControl(minuten),
    sekunden: new FormControl(sekunden),
  });

type Abschnitt = 'angaben' | 'filmplakat' | 'verleihvorgabe' | 'werbung';

/** Dialog für FilmKorrigieren, FilmplakatZuordnen, VerleihvorgabeErfassen und WerbungZuordnen. Jeder Abschnitt wird für sich gespeichert. */
@Component({
  selector: 'app-film-bearbeiten-dialog',
  imports: [
    Dialog,
    Fehlermeldung,
    MatButton,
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
    .spot {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr auto;
      gap: 0.5rem;
      align-items: center;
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

  protected readonly texte = FILM_BEARBEITEN_FEHLER;
  protected readonly altersfreigaben = ALTERSFREIGABEN;
  protected readonly formatiere = formatiereAltersfreigabe;
  protected readonly film = signal<FilmAuswahl | undefined>(undefined);
  protected readonly abschnitt = signal<Abschnitt>('angaben');
  private readonly eingabefehler = signal<Fehlerart | undefined>(undefined);
  protected readonly angezeigt = computed(() => {
    const fehler = this.eingabefehler() ?? this.fehler();
    // „Eingabe“ meint sonst die Werbespots.
    return fehler === 'Eingabe' && this.abschnitt() === 'filmplakat'
      ? 'filmplakatUngueltig'
      : fehler;
  });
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

  oeffnen(film: FilmAuswahl): void {
    this.film.set(film);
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

  schliessen(): void {
    this.dialog().schliessen();
  }

  protected spotHinzufuegen(): void {
    this.werbung.controls.spots.push(werbespot());
  }

  protected spotEntfernen(index: number): void {
    this.werbung.controls.spots.removeAt(index);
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
    const gueltig = spots.every((s) => s.titel && Number.isInteger(s.sekunden) && s.sekunden > 0);
    this.beginne('werbung', gueltig ? undefined : 'Eingabe', () =>
      this.werbungZuordnen.emit(spots.map((s) => ({ titel: s.titel, dauer: `PT${s.sekunden}S` }))),
    );
  }

  private beginne(abschnitt: Abschnitt, fehler: Fehlerart | undefined, senden: () => void): void {
    this.abgesendet.emit();
    this.abschnitt.set(abschnitt);
    this.eingabefehler.set(fehler);
    if (!fehler) {
      senden();
    }
  }
}
