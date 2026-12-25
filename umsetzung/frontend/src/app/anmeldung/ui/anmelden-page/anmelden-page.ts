import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';

import { AnmeldungFacade } from '../../../shared/anmeldung/anmeldung.facade';
import { fehlerfokus, Feldfehler } from '../../../shared/ui/feldfehler';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';

const TEXTE = {
  FalscheAngaben: 'Benutzername oder Passwort ist falsch.',
  ZuVieleFehlversuche: 'Zu viele Fehlversuche. Warte eine Minute und versuche es dann noch einmal.',
  technisch: 'Die Anmeldung ist gerade nicht möglich. Versuche es noch einmal.',
} as const;

/** Anmeldung des Personals (konzeption/ux/anmeldung/ux.md). */
@Component({
  selector: 'app-anmelden-page',
  imports: [
    Fehlermeldung,
    Feldfehler,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
  ],
  template: `
    <main>
      <h1>Anmelden</h1>
      @if (anmeldung.abgelaufen() && !anmeldung.anmelden.fehler()) {
        <p class="hinweis" role="status">Deine Anmeldung ist abgelaufen. Melde dich neu an.</p>
      }
      <app-fehlermeldung [fehler]="anmeldung.anmelden.fehler()" [texte]="texte" />
      <form [formGroup]="form" (ngSubmit)="absenden()">
        <mat-form-field>
          <mat-label>Benutzername</mat-label>
          <input
            #name
            matInput
            formControlName="benutzername"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            [appFeldfehler]="fehlt().name"
          />
          <mat-error>{{ fehlt().name }}</mat-error>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Passwort</mat-label>
          <input
            #passwort
            matInput
            type="password"
            formControlName="passwort"
            autocomplete="current-password"
            [appFeldfehler]="fehlt().passwort"
          />
          <mat-error>{{ fehlt().passwort }}</mat-error>
        </mat-form-field>
        <button matButton="filled" type="submit" [disabled]="anmeldung.anmelden.laedt()">
          {{ anmeldung.anmelden.laedt() ? 'Du wirst angemeldet …' : 'Anmelden' }}
        </button>
      </form>
    </main>
  `,
  styles: `
    main {
      max-width: 26rem;
      margin: auto;
      padding: 8vh 1rem 1rem;
    }
    h1 {
      margin: 0 0 1.5rem;
      font: var(--mat-sys-headline-medium);
    }
    form {
      display: grid;
      gap: 1rem;
    }
    button {
      min-height: 3rem;
    }
    .hinweis {
      margin: 0 0 1rem;
      padding: 1rem;
      border-radius: var(--mat-sys-corner-medium);
      color: var(--mat-sys-on-primary-container);
      background: var(--mat-sys-primary-container);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnmeldenPage {
  protected readonly anmeldung = inject(AnmeldungFacade);
  private readonly router = inject(Router);
  private readonly zurueck = inject(ActivatedRoute).snapshot.queryParamMap.get('zurueck') ?? '';
  private readonly nameFeld = viewChild.required<ElementRef<HTMLInputElement>>('name');
  private readonly passwortFeld = viewChild.required<ElementRef<HTMLInputElement>>('passwort');
  private readonly fokussiereFehler = fehlerfokus();

  protected readonly texte = TEXTE;
  protected readonly form = new FormGroup({
    benutzername: new FormControl('', { nonNullable: true }),
    passwort: new FormControl('', { nonNullable: true }),
  });
  protected readonly fehlt = signal<{ readonly name?: string; readonly passwort?: string }>({});

  constructor() {
    this.anmeldung.anmelden.fehlerVerwerfen();
    afterNextRender(() => this.nameFeld().nativeElement.focus());
  }

  protected async absenden(): Promise<void> {
    const { benutzername, passwort } = this.form.getRawValue();
    const name = benutzername.trim();
    this.anmeldung.anmelden.fehlerVerwerfen();
    this.fehlt.set({
      name: name ? undefined : 'Gib deinen Benutzernamen ein.',
      passwort: passwort ? undefined : 'Gib dein Passwort ein.',
    });
    if (!name || !passwort) {
      this.fokussiereFehler();
    } else if (await this.anmeldung.melde(name, passwort)) {
      const ziel = this.anmeldung.darf(this.zurueck) ? this.zurueck : this.anmeldung.einstieg();
      await this.router.navigateByUrl(ziel, { replaceUrl: true });
    } else if (this.anmeldung.anmelden.fehler() === 'FalscheAngaben') {
      this.form.controls.passwort.reset();
      this.passwortFeld().nativeElement.focus();
    }
  }
}
