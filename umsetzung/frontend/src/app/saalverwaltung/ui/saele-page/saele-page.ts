import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTag } from '../../../shared/zeit';
import { SaeleVerwaltenFacade } from '../../application/saele-verwalten.facade';
import { naechsteBezeichnung, platzanzahl, SaalUebersicht } from '../../domain/saal';
import { FEHLERTEXTE, LADEFEHLER } from '../fehlertexte';

const reihe = (bezeichnung: string, anzahlPlaetze: number | null) =>
  new FormGroup({
    bezeichnung: new FormControl(bezeichnung, {
      nonNullable: true,
      validators: Validators.required,
    }),
    anzahlPlaetze: new FormControl(anzahlPlaetze, [
      Validators.required,
      Validators.min(1),
      Validators.pattern(/^\d+$/),
    ]),
  });

/** Säle sehen, einrichten und umbauen. */
@Component({
  selector: 'app-saele-page',
  imports: [
    Dialog,
    Fehlermeldung,
    Kopfzeile,
    MatButton,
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
      align-items: center;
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

  private readonly dialog = viewChild.required(Dialog);

  /** Saal, der umgebaut wird, undefined beim Einrichten. */
  protected readonly umbau = signal<SaalUebersicht | undefined>(undefined);
  protected readonly meldung = signal('');
  protected readonly unvollstaendig = signal(false);
  protected readonly fehler = computed(() =>
    this.unvollstaendig() ? 'Eingabe' : this.facade.aendern.fehler(),
  );

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    gueltigAb: new FormControl('', { nonNullable: true, validators: Validators.required }),
    reihen: new FormArray([reihe('1', null)]),
  });

  constructor() {
    afterNextRender(() => void this.facade.ladeSaeleAnzeigen());
  }

  protected oeffnen(saal?: SaalUebersicht): void {
    this.facade.aendern.fehlerVerwerfen();
    this.unvollstaendig.set(false);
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
  }

  protected schliessen(): void {
    this.dialog().schliessen();
  }

  protected async speichern(): Promise<void> {
    const { name, gueltigAb, reihen } = this.form.getRawValue();
    const umbau = this.umbau();
    this.unvollstaendig.set(this.form.invalid || reihen.length === 0 || (!umbau && !name.trim()));
    if (this.unvollstaendig()) {
      return;
    }
    const saalplan = {
      reihen: reihen.map((r) => ({
        bezeichnung: r.bezeichnung,
        anzahlPlaetze: r.anzahlPlaetze ?? 0,
      })),
    };
    const gelungen = umbau
      ? await this.facade.saalUmbauen(umbau.saalId, { saalplan, gueltigAb })
      : await this.facade.saalEinrichten({ name, saalplan, gueltigAb });
    if (gelungen) {
      this.meldung.set(
        umbau
          ? `Der Umbau von „${umbau.name}“ ab ${formatiereTag(gueltigAb)} ist gespeichert.`
          : `Saal „${name}“ wurde eingerichtet.`,
      );
      this.schliessen();
      void this.facade.ladeSaeleAnzeigen();
    }
  }
}
