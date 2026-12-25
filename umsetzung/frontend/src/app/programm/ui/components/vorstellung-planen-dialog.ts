import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { RouterLink } from '@angular/router';

import { leseEuro } from '../../../shared/geld';
import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { fehlerfokus, Feldfehler } from '../../../shared/ui/feldfehler';
import { Fehlerart } from '../../../shared/vorgang';
import { Tag, zeitpunkt } from '../../../shared/zeit';
import { VorstellungPlanen } from '../../application/wochenplan-erstellen.port';
import { FilmAuswahl, laufzeitAusMinuten } from '../../domain/film';
import {
  istOeffentlich,
  SaalAuswahl,
  Veranstaltungsart,
  VERANSTALTUNGSARTEN,
} from '../../domain/wochenplan';
import { AUSWAHL_LADEFEHLER, PLANUNG_FEHLER } from '../fehlertexte';

type Feld = 'filmId' | 'titel' | 'dauer' | 'tag' | 'uhrzeit' | 'saalId' | 'kartenpreis';
type Feldtexte = Partial<Record<Feld, string>>;

/** Feld, an dem ein Fehler des Backends steht. Alle anderen stehen über dem Formular. */
const FELD: Readonly<Record<string, Feld>> = {
  FilmUnbekannt: 'filmId',
  UngueltigeDauer: 'dauer',
  BeginnAusserhalbDerKinowoche: 'tag',
  BeginnNichtInDerZukunft: 'tag',
  SaalUnbekannt: 'saalId',
  SaalAmTagNichtVerfuegbar: 'saalId',
  SaalBelegt: 'saalId',
  KartenpreisFehlt: 'kartenpreis',
};

/** Dialog für VorstellungPlanen und ZusatzvorstellungPlanen. Er zeigt nur Angaben, die zur Art passen. */
@Component({
  selector: 'app-vorstellung-planen-dialog',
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
    RouterLink,
  ],
  template: `
    <app-dialog
      [titel]="zusatz() ? 'Zusatzvorstellung planen' : 'Vorstellung planen'"
      [laedt]="laedt()"
    >
      <app-fehlermeldung
        [fehler]="ladenGescheitert() ? 'technisch' : undefined"
        [texte]="ladefehler"
        [wiederholbar]="true"
        (erneut)="erneutLaden.emit(form.controls.tag.value)"
      />
      <form class="formular" [formGroup]="form" (ngSubmit)="absenden()">
        <app-fehlermeldung [fehler]="uebrigerFehler()" [texte]="texte" />
        <mat-form-field>
          <mat-label>Art</mat-label>
          <select matNativeControl formControlName="art">
            @for (a of arten; track a[0]) {
              <option [value]="a[0]">{{ a[1] }}</option>
            }
          </select>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Film</mat-label>
          <select matNativeControl formControlName="filmId" [appFeldfehler]="feldfehler().filmId">
            <option value="">
              {{ art() === 'FILMVORSTELLUNG' ? 'Bitte wählen' : 'Kein Film, eigener Titel' }}
            </option>
            @for (film of filme() ?? []; track film.filmId) {
              <option [value]="film.filmId">{{ film.titel }}</option>
            }
          </select>
          <mat-error>{{ feldfehler().filmId }}</mat-error>
        </mat-form-field>
        @if (filme()?.length === 0) {
          <p class="hilfe">
            Noch kein Film angelegt. <a routerLink="/programm/filme">Zur Seite Filme</a>
          </p>
        }
        @if (mitTitel()) {
          <div class="paar">
            <mat-form-field>
              <mat-label>Eigener Titel</mat-label>
              <input
                matInput
                type="text"
                autocomplete="off"
                formControlName="titel"
                [appFeldfehler]="feldfehler().titel"
              />
              <mat-error>{{ feldfehler().titel }}</mat-error>
            </mat-form-field>
            <mat-form-field>
              <mat-label>Dauer in Minuten</mat-label>
              <input
                matInput
                type="number"
                formControlName="dauer"
                [appFeldfehler]="feldfehler().dauer"
              />
              <mat-error>{{ feldfehler().dauer }}</mat-error>
            </mat-form-field>
          </div>
        }
        <div class="paar">
          <mat-form-field>
            <mat-label>Tag</mat-label>
            <input
              #tagFeld
              matInput
              type="date"
              formControlName="tag"
              [appFeldfehler]="feldfehler().tag"
              (change)="tagGewaehlt.emit(tagFeld.value)"
            />
            <mat-error>{{ feldfehler().tag }}</mat-error>
          </mat-form-field>
          <mat-form-field>
            <mat-label>Uhrzeit</mat-label>
            <input
              matInput
              type="time"
              formControlName="uhrzeit"
              [appFeldfehler]="feldfehler().uhrzeit"
            />
            <mat-error>{{ feldfehler().uhrzeit }}</mat-error>
          </mat-form-field>
        </div>
        <mat-form-field>
          <mat-label>Saal</mat-label>
          <select matNativeControl formControlName="saalId" [appFeldfehler]="feldfehler().saalId">
            <option value="">Bitte wählen</option>
            @for (saal of saele(); track saal.saalId) {
              <option [value]="saal.saalId">{{ saal.name }} ({{ saal.platzanzahl }} Plätze)</option>
            }
          </select>
          <mat-error>{{ feldfehler().saalId }}</mat-error>
        </mat-form-field>
        @if (mitPreis()) {
          <mat-form-field>
            <mat-label>Kartenpreis in Euro</mat-label>
            <input
              matInput
              type="text"
              inputmode="decimal"
              autocomplete="off"
              formControlName="kartenpreis"
              [appFeldfehler]="feldfehler().kartenpreis"
            />
            <mat-error>{{ feldfehler().kartenpreis }}</mat-error>
          </mat-form-field>
        }
        <div class="aktionen">
          <button matButton="filled" type="submit" [disabled]="laedt()">Planen</button>
          <button matButton type="button" [disabled]="laedt()" (click)="schliessen()">
            Abbrechen
          </button>
        </div>
      </form>
    </app-dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VorstellungPlanenDialog {
  readonly zusatz = input(false);
  /** Undefined, solange sie nicht geladen sind. */
  readonly filme = input.required<readonly FilmAuswahl[] | undefined>();
  /** Säle, die am gewählten Tag verfügbar sind. */
  readonly saele = input.required<readonly SaalAuswahl[]>();
  readonly laedt = input(false);
  readonly fehler = input<Fehlerart | undefined>();

  /** Filme oder Säle fehlen, weil das Laden gescheitert ist. */
  readonly ladenGescheitert = input(false);

  readonly tagGewaehlt = output<Tag>();
  /** Filme und Säle zum gewählten Tag noch einmal laden. */
  readonly erneutLaden = output<Tag>();
  readonly planen = output<VorstellungPlanen>();
  /** Jedes Absenden, ein alter Fehler gilt dann nicht mehr. */
  readonly abgesendet = output<void>();

  protected readonly texte = PLANUNG_FEHLER;
  protected readonly ladefehler = AUSWAHL_LADEFEHLER;
  protected readonly arten = Object.entries(VERANSTALTUNGSARTEN);
  private readonly eingabefehler = signal<Feldtexte>({});
  protected readonly feldfehler = computed<Feldtexte>(() => {
    const fehler = this.fehler();
    const feld = fehler && FELD[fehler];
    return feld
      ? { [feld]: PLANUNG_FEHLER[fehler as keyof typeof PLANUNG_FEHLER] }
      : this.eingabefehler();
  });
  protected readonly uebrigerFehler = computed(() => {
    const fehler = this.fehler();
    return fehler && FELD[fehler] ? undefined : fehler;
  });
  private readonly fokussiereFehler = fehlerfokus();
  private readonly dialog = viewChild.required(Dialog);

  protected readonly form = new FormGroup({
    art: new FormControl<Veranstaltungsart>('FILMVORSTELLUNG', { nonNullable: true }),
    filmId: new FormControl('', { nonNullable: true }),
    titel: new FormControl('', { nonNullable: true }),
    dauer: new FormControl<number | null>(null),
    tag: new FormControl('', { nonNullable: true }),
    uhrzeit: new FormControl('20:00', { nonNullable: true }),
    saalId: new FormControl('', { nonNullable: true }),
    kartenpreis: new FormControl('', { nonNullable: true }),
  });
  protected readonly art = toSignal(this.form.controls.art.valueChanges, {
    initialValue: 'FILMVORSTELLUNG' as Veranstaltungsart,
  });
  private readonly filmId = toSignal(this.form.controls.filmId.valueChanges, { initialValue: '' });
  protected readonly mitTitel = computed(
    () => this.art() !== 'FILMVORSTELLUNG' && this.filmId() === '',
  );
  protected readonly mitPreis = computed(() => istOeffentlich(this.art()));

  constructor() {
    effect(() => {
      if (this.fehler()) {
        this.fokussiereFehler();
      }
    });
  }

  oeffnen(tag: Tag): void {
    this.eingabefehler.set({});
    this.form.reset({ tag });
    this.dialog().oeffnen();
  }

  schliessen(): void {
    this.dialog().schliessen();
  }

  protected absenden(): void {
    const w = this.form.getRawValue();
    // Der gewählte Saal kann nach einem Wechsel des Tages in der Liste fehlen.
    const saalId = this.saele().find((saal) => saal.saalId === w.saalId)?.saalId;
    const film = this.filme()?.find((f) => f.filmId === w.filmId);
    const kartenpreis = this.mitPreis() ? leseEuro(w.kartenpreis) : undefined;
    const mitTitel = this.mitTitel();
    const eingabefehler: Feldtexte = {
      ...(!film && !mitTitel && { filmId: PLANUNG_FEHLER.FilmFehlt }),
      ...(mitTitel && !w.titel.trim() && { titel: PLANUNG_FEHLER.TitelFehlt }),
      ...(mitTitel && !Number.isInteger(w.dauer) && { dauer: PLANUNG_FEHLER.DauerFehlt }),
      ...(!w.tag && { tag: PLANUNG_FEHLER.TagFehlt }),
      ...(!w.uhrzeit && { uhrzeit: PLANUNG_FEHLER.UhrzeitFehlt }),
      ...(!saalId && { saalId: PLANUNG_FEHLER.SaalFehlt }),
      ...(this.mitPreis() && !kartenpreis && { kartenpreis: PLANUNG_FEHLER.KartenpreisFehlt }),
    };
    this.abgesendet.emit();
    this.eingabefehler.set(eingabefehler);
    if (Object.keys(eingabefehler).length > 0 || !saalId) {
      this.fokussiereFehler();
      return;
    }
    this.planen.emit({
      art: w.art,
      saalId,
      beginn: zeitpunkt(w.tag, w.uhrzeit),
      ...(film
        ? { filmId: film.filmId }
        : { titel: w.titel, dauer: laufzeitAusMinuten(w.dauer ?? 0) }),
      ...(kartenpreis && { kartenpreis }),
    });
  }
}
