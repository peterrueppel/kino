import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { fehlerfokus, Feldfehler } from '../../../shared/ui/feldfehler';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { Fehlerart } from '../../../shared/vorgang';
import { heute, uhrzeitVon } from '../../../shared/zeit';
import { AblaufplaeneAnsehenFacade } from '../../application/ablaufplaene-ansehen.facade';
import { EinlassKontrollierenFacade } from '../../application/einlass-kontrollieren.facade';
import { KameraEinlassFacade } from '../../application/kamera-einlass.facade';
import { Kartennummer, Veranstaltung, veranstaltungen } from '../../domain/ablauf';
import { KameraScan } from '../components/kamera-scan';
import { EINLASS_FEHLER, KAMERA_FEHLER, PLAN_FEHLER } from '../fehlertexte';

interface Ergebnis {
  readonly kartennummer: Kartennummer;
  readonly fehler: Fehlerart | undefined;
}

/** Kinokarten mit der Kamera oder einem Scanner prüfen. Der Scanner arbeitet wie eine Tastatur und schließt mit der Eingabetaste ab. */
@Component({
  selector: 'app-einlass-page',
  imports: [
    Fehlermeldung,
    Feldfehler,
    KameraScan,
    Kopfzeile,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
  ],
  providers: [AblaufplaeneAnsehenFacade, EinlassKontrollierenFacade, KameraEinlassFacade],
  template: `
    <app-kopfzeile />
    <main class="seite">
      @if (kamera.kamera()) {
        <app-kamera-scan [vorstellung]="gewaehlte()" />
      } @else {
        <div class="kopf"><h1>Einlass</h1></div>
        <app-fehlermeldung
          [fehler]="plaene.gesamtablaufplan.fehler()"
          [texte]="planFehler"
          [wiederholbar]="true"
          (erneut)="plaene.ladeGesamtablaufplanAnzeigen(tag())"
        />
        <form class="formular" (submit)="$event.preventDefault(); scannen()">
          <div class="paar">
            <mat-form-field>
              <mat-label>Tag</mat-label>
              <input
                #tagFeld
                matInput
                type="date"
                [value]="tag()"
                (change)="tagWaehlen(tagFeld.value)"
              />
            </mat-form-field>
            <mat-form-field>
              <mat-label>Vorstellung</mat-label>
              <select
                #auswahl
                #vorstellungFeld
                matNativeControl
                (change)="vorstellungWaehlen(auswahl.value)"
              >
                <option value="" [selected]="vorstellungId() === ''">Bitte wählen</option>
                @for (v of auswahlliste(); track v.vorstellungId) {
                  <option
                    [value]="v.vorstellungId"
                    [selected]="v.vorstellungId === vorstellungId()"
                  >
                    {{ beschriftung(v) }}
                  </option>
                }
              </select>
            </mat-form-field>
          </div>
          <div aria-live="polite">
            @if (plaene.gesamtablaufplan.laedt()) {
              <p class="hinweis">Ablaufplan wird geladen …</p>
            } @else if (plan() && auswahlliste().length === 0) {
              <p class="hinweis">An diesem Tag gibt es keine Vorstellungen.</p>
            }
          </div>
          <app-fehlermeldung
            [fehler]="ohneVorstellung() ? 'VorstellungFehlt' : kamera.fehler()"
            [texte]="kameraFehler"
          />
          <button
            #kameraKnopf
            class="kameraknopf"
            matButton="filled"
            type="button"
            (click)="kameraStarten()"
          >
            Mit Kamera scannen
          </button>
          <mat-form-field>
            <mat-label>Kartennummer</mat-label>
            <input
              #codeFeld
              matInput
              type="text"
              autocomplete="off"
              [formControl]="kartennummer"
              [appFeldfehler]="nummerFehlt()"
              (input)="nummerFehlt.set(undefined)"
            />
            <mat-error>{{ nummerFehlt() }}</mat-error>
          </mat-form-field>
          <div class="aktionen">
            <button matButton="outlined" type="submit">Prüfen</button>
            <button
              matButton="outlined"
              type="button"
              [attr.aria-pressed]="einlass.ton()"
              (click)="einlass.tonSchalten()"
            >
              Ton <span aria-hidden="true">{{ einlass.ton() ? 'an' : 'aus' }}</span>
            </button>
          </div>
        </form>
        <div class="ergebnis">
          <div role="status">
            @for (e of zutritte(); track $index) {
              <p class="meldung zutritt">
                Zutritt <span class="nummer">Kinokarte {{ e.kartennummer }}</span>
              </p>
            }
          </div>
          @for (e of abgelehnte(); track $index) {
            <app-fehlermeldung [fehler]="e.fehler" [texte]="einlassFehler" />
            <p class="nummer">Kinokarte {{ e.kartennummer }}</p>
          }
          @if (offen() > 0) {
            <p class="nummer">Wird geprüft …</p>
          }
        </div>
      }
    </main>
  `,
  styles: `
    form {
      max-width: 45rem;
    }
    .kameraknopf {
      width: 100%;
      min-height: 3rem;
      margin-bottom: 1.5rem;
    }
    .ergebnis {
      margin-top: 1rem;
      font: var(--mat-sys-headline-small);
    }
    .hinweis {
      margin: 0;
    }
    /* Dasselbe Grün wie mit der Kamera. */
    .meldung.zutritt {
      color: #fff;
      background: #1b6e20;
    }
    .nummer {
      display: block;
      font: var(--mat-sys-body-medium);
      overflow-wrap: anywhere;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EinlassPage {
  protected readonly plaene = inject(AblaufplaeneAnsehenFacade);
  protected readonly einlass = inject(EinlassKontrollierenFacade);
  protected readonly kamera = inject(KameraEinlassFacade);
  protected readonly planFehler = PLAN_FEHLER;
  protected readonly einlassFehler = EINLASS_FEHLER;
  protected readonly kameraFehler = KAMERA_FEHLER;

  protected readonly tag = signal(heute());
  protected readonly vorstellungId = signal('');
  protected readonly ohneVorstellung = signal(false);
  protected readonly kartennummer = new FormControl('', { nonNullable: true });
  protected readonly nummerFehlt = signal<string | undefined>(undefined);
  private readonly fokussiereFehler = fehlerfokus();
  /** Gescannte Kinokarten, deren Prüfung noch läuft. */
  protected readonly offen = signal(0);
  /** Alle Ergebnisse, seit zuletzt nichts mehr offen war. So verdrängt bei schnellen Scans keines das andere. */
  private readonly ergebnisse = signal<readonly Ergebnis[]>([]);
  protected readonly zutritte = computed(() => this.ergebnisse().filter((e) => !e.fehler));
  protected readonly abgelehnte = computed(() => this.ergebnisse().filter((e) => e.fehler));
  /** Beim Laden eines anderen Tages steht noch der bisherige Plan da, seine Vorstellungen gelten nicht mehr. */
  protected readonly plan = computed(() => {
    const plan = this.plaene.gesamtablaufplan.daten();
    return plan?.tag === this.tag() ? plan : undefined;
  });
  protected readonly auswahlliste = computed(() => {
    const plan = this.plan();
    return plan ? veranstaltungen(plan) : [];
  });

  protected readonly gewaehlte = computed(() => {
    const vorstellung = this.auswahlliste().find((v) => v.vorstellungId === this.vorstellungId());
    return vorstellung ? this.beschriftung(vorstellung) : '';
  });

  private readonly codeFeld = viewChild<ElementRef<HTMLInputElement>>('codeFeld');
  private readonly vorstellungFeld = viewChild<ElementRef<HTMLSelectElement>>('vorstellungFeld');
  private readonly kameraKnopf = viewChild('kameraKnopf', { read: ElementRef<HTMLElement> });
  private kameraLief = false;

  constructor() {
    // Nach der Kamera steht der Fokus wieder dort, wo sie gestartet wurde.
    effect(() => {
      const knopf = this.kameraKnopf();
      if (this.kamera.kamera()) {
        this.kameraLief = true;
      } else if (knopf && this.kameraLief) {
        this.kameraLief = false;
        knopf.nativeElement.focus();
      }
    });
    effect(() => void this.plaene.ladeGesamtablaufplanAnzeigen(this.tag()));
  }

  protected beschriftung(v: Veranstaltung): string {
    return `${uhrzeitVon(v.beginn)} ${v.titel}, ${v.saalName}`;
  }

  protected tagWaehlen(tag: string): void {
    if (tag) {
      this.vorstellungWaehlen('');
      this.tag.set(tag);
    }
  }

  protected vorstellungWaehlen(id: string): void {
    this.vorstellungId.set(id);
    this.ohneVorstellung.set(false);
    this.nummerFehlt.set(undefined);
    this.kamera.fehlerVerwerfen();
    this.ergebnisse.set([]);
    this.codeFeld()?.nativeElement.focus();
  }

  protected async kameraStarten(): Promise<void> {
    this.ergebnisse.set([]);
    this.nummerFehlt.set(undefined);
    this.kamera.fehlerVerwerfen();
    if (!this.vorstellungId()) {
      this.ohneVorstellung.set(true);
      this.vorstellungFeld()?.nativeElement.focus();
      return;
    }
    await this.kamera.starten(this.vorstellungId());
  }

  protected async scannen(): Promise<void> {
    const kartennummer = this.kartennummer.value.trim();
    if (!kartennummer && this.offen() > 0) {
      // Manche Scanner schließen mit zwei Zeilenenden ab.
      return;
    }
    this.einlass.tonVorbereiten();
    this.ohneVorstellung.set(!this.vorstellungId());
    this.nummerFehlt.set(undefined);
    // Sofort frei für die nächste Kinokarte, sonst hängt sich der nächste Scan an.
    this.feldLeeren();
    if (this.offen() === 0) {
      this.ergebnisse.set([]);
    }
    if (this.ohneVorstellung()) {
      if (kartennummer) {
        this.einlass.signalGeben(false);
      }
      return;
    }
    if (!kartennummer) {
      this.nummerFehlt.set(EINLASS_FEHLER.KartennummerFehlt);
      this.fokussiereFehler();
      return;
    }
    this.offen.update((n) => n + 1);
    const fehler = await this.einlass.kinokarteEntwerten(kartennummer, this.vorstellungId());
    this.offen.update((n) => n - 1);
    this.einlass.signalGeben(!fehler);
    this.ergebnisse.update((bisher) => [...bisher, { kartennummer, fehler }]);
  }

  private feldLeeren(): void {
    this.kartennummer.setValue('');
    this.codeFeld()?.nativeElement.focus();
  }
}
