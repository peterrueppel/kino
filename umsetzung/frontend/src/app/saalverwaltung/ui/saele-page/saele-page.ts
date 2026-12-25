import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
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
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTag } from '../../../shared/zeit';
import { SaeleVerwaltenFacade } from '../../application/saele-verwalten.facade';
import { naechsteBezeichnung, platzanzahl, SaalId, SaalUebersicht } from '../../domain/saal';
import { FEHLERTEXTE, LADEFEHLER, UMBAUHINWEIS } from '../fehlertexte';

const reihe = (bezeichnung: string, anzahlPlaetze: number | null) =>
  new FormGroup({
    bezeichnung: new FormControl(bezeichnung, { nonNullable: true }),
    anzahlPlaetze: new FormControl(anzahlPlaetze),
  });

/** Texte je Feld, aus der Prüfung beim Absenden. */
interface Eingabefehler {
  readonly name?: string;
  readonly gueltigAb?: string;
  readonly reihen?: readonly { readonly bezeichnung?: string; readonly plaetze?: string }[];
}

/** Fehler des Backends, die zu einem Feld gehören. Alle anderen stehen über dem Formular. */
const AM_FELD = ['SaalnameBereitsVergeben', 'UmbauAmSelbenTagVorhanden'];

/** Säle sehen, einrichten und umbauen. */
@Component({
  selector: 'app-saele-page',
  imports: [
    Dialog,
    Fehlermeldung,
    Feldfehler,
    Kopfzeile,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
  ],
  providers: [SaeleVerwaltenFacade],
  templateUrl: './saele-page.html',
  styles: `
    .reihe {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 0.5rem;
      align-items: start;
    }
    fieldset {
      display: grid;
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      border: 0;
    }
    legend {
      margin-bottom: 0.5rem;
      font: var(--mat-sys-title-small);
    }
    .hinweis {
      margin: 0 0 1.25rem;
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaelePage {
  protected readonly facade = inject(SaeleVerwaltenFacade);
  protected readonly texte = FEHLERTEXTE;
  protected readonly ladefehler = LADEFEHLER;
  protected readonly tag = formatiereTag;
  protected readonly platzanzahl = platzanzahl;
  protected readonly umbauhinweis = UMBAUHINWEIS;
  protected readonly anzahl = (n: number, einzahl: string, mehrzahl: string): string =>
    `${n} ${n === 1 ? einzahl : mehrzahl}`;

  private readonly dialog = viewChild.required(Dialog);

  /** Saal, der umgebaut wird, undefined beim Einrichten. */
  protected readonly umbau = signal<SaalUebersicht | undefined>(undefined);
  protected readonly meldung = signal('');
  /** Gerade eingerichteter oder umgebauter Saal. */
  protected readonly hervorgehoben = signal<SaalId | undefined>(undefined);
  protected readonly eingabefehler = signal<Eingabefehler>({});
  private readonly ohneReihe = signal(false);
  private readonly fokussiereFehler = fehlerfokus();
  protected readonly fehler = computed(() => {
    const fehler = this.ohneReihe() ? 'ReiheFehlt' : this.facade.aendern.fehler();
    return fehler && AM_FELD.includes(fehler) ? undefined : fehler;
  });
  protected readonly nameFehler = computed(
    () =>
      this.eingabefehler().name ??
      (this.facade.aendern.fehler() === 'SaalnameBereitsVergeben'
        ? FEHLERTEXTE.SaalnameBereitsVergeben
        : undefined),
  );
  protected readonly tagFehler = computed(
    () =>
      this.eingabefehler().gueltigAb ??
      (this.facade.aendern.fehler() === 'UmbauAmSelbenTagVorhanden'
        ? FEHLERTEXTE.UmbauAmSelbenTagVorhanden
        : undefined),
  );

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    gueltigAb: new FormControl('', { nonNullable: true }),
    reihen: new FormArray([reihe('1', null)]),
  });

  constructor() {
    afterNextRender(() => void this.facade.ladeSaeleAnzeigen());
  }

  protected oeffnen(saal?: SaalUebersicht): void {
    this.fehlerVerwerfen();
    this.meldung.set('');
    this.hervorgehoben.set(undefined);
    this.umbau.set(saal);
    // Ein Umbau beginnt mit den Reihen der letzten Bestuhlung.
    const vorlage = saal?.bestuhlungen
      .at(-1)
      ?.saalplan.reihen.map((r) => reihe(r.bezeichnung, r.anzahlPlaetze));
    this.form.setControl('reihen', new FormArray(vorlage ?? [reihe('1', null)]));
    this.form.patchValue({ name: '', gueltigAb: '' });
    this.dialog().oeffnen();
  }

  protected reiheHinzufuegen(): void {
    const letzte = this.form.controls.reihen.controls.at(-1)?.getRawValue();
    this.form.controls.reihen.push(
      reihe(letzte ? naechsteBezeichnung(letzte.bezeichnung) : '1', letzte?.anzahlPlaetze ?? null),
    );
  }

  protected reiheEntfernen(index: number): void {
    this.form.controls.reihen.removeAt(index);
    // Die Texte gehören zu den bisherigen Zeilen.
    this.eingabefehler.update((bisher) => ({ ...bisher, reihen: undefined }));
  }

  protected schliessen(): void {
    this.dialog().schliessen();
  }

  protected async speichern(): Promise<void> {
    const { name, gueltigAb, reihen } = this.form.getRawValue();
    const umbau = this.umbau();
    this.fehlerVerwerfen();
    const fehler: Eingabefehler = {
      name: umbau || name.trim() ? undefined : FEHLERTEXTE.NameFehlt,
      gueltigAb: gueltigAb ? undefined : FEHLERTEXTE.TagFehlt,
      reihen: pruefeReihen(reihen),
    };
    this.eingabefehler.set(fehler);
    this.ohneReihe.set(reihen.length === 0);
    const reihenFehler = fehler.reihen?.some((r) => r.bezeichnung || r.plaetze);
    if (fehler.name || fehler.gueltigAb || reihenFehler || this.ohneReihe()) {
      this.fokussiereFehler();
      return;
    }
    const saalplan = {
      reihen: reihen.map((r) => ({
        bezeichnung: r.bezeichnung,
        anzahlPlaetze: r.anzahlPlaetze ?? 0,
      })),
    };
    const saalId = umbau
      ? (await this.facade.saalUmbauen(umbau.saalId, { saalplan, gueltigAb })) && umbau.saalId
      : await this.facade.saalEinrichten({ name, saalplan, gueltigAb });
    if (saalId) {
      this.hervorgehoben.set(saalId);
      this.meldung.set(
        umbau
          ? `Der Umbau von „${umbau.name}“ ab ${formatiereTag(gueltigAb)} ist gespeichert.`
          : `Saal „${name}“ wurde eingerichtet.`,
      );
      this.schliessen();
      void this.facade.ladeSaeleAnzeigen();
    } else {
      this.fokussiereFehler();
    }
  }

  private fehlerVerwerfen(): void {
    this.facade.aendern.fehlerVerwerfen();
    this.eingabefehler.set({});
    this.ohneReihe.set(false);
  }
}

function pruefeReihen(
  reihen: readonly { bezeichnung: string; anzahlPlaetze: number | null }[],
): Eingabefehler['reihen'] {
  return reihen.map(({ bezeichnung, anzahlPlaetze }, i) => ({
    bezeichnung: !bezeichnung.trim()
      ? FEHLERTEXTE.BezeichnungFehlt
      : reihen.findIndex((r) => r.bezeichnung === bezeichnung) < i
        ? FEHLERTEXTE.BezeichnungDoppelt
        : undefined,
    plaetze:
      Number.isInteger(anzahlPlaetze) && (anzahlPlaetze ?? 0) >= 1
        ? undefined
        : FEHLERTEXTE.PlaetzeFehlen,
  }));
}
