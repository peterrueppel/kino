import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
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
import { formatiereTagLang, tagVon, uhrzeitVon } from '../../../shared/zeit';
import { EinlassKontrollierenFacade } from '../../application/einlass-kontrollieren.facade';
import { KameraEinlassFacade } from '../../application/kamera-einlass.facade';
import { Einlass, istOffen, Kartennummer } from '../../domain/ablauf';
import { KameraScan } from '../components/kamera-scan';
import { AUSWAHL_FEHLER, EINLASS_FEHLER, KAMERA_FEHLER } from '../fehlertexte';

/** So oft rückt die Auswahl mit der Uhrzeit weiter. */
const TAKT_MS = 10_000;
const NEU_LADEN_MS = 5 * 60_000;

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
  providers: [EinlassKontrollierenFacade, KameraEinlassFacade],
  template: `
    <app-kopfzeile />
    <main class="seite">
      @if (kamera.kamera()) {
        <app-kamera-scan [vorstellung]="gewaehlte()" />
      } @else {
        <div class="kopf"><h1>Einlass</h1></div>
        <app-fehlermeldung
          [fehler]="einlass.einlaesse.fehler()"
          [texte]="auswahlFehler"
          [wiederholbar]="true"
          (erneut)="laden()"
        />
        <form class="formular" (submit)="$event.preventDefault(); scannen()">
          <mat-form-field>
            <mat-label>Vorstellung</mat-label>
            <select
              #auswahl
              #vorstellungFeld
              matNativeControl
              (change)="vorstellungWaehlen(auswahl.value)"
            >
              <option value="" [selected]="!gewaehlt()">Bitte wählen</option>
              @for (v of auswahlliste(); track v.vorstellungId) {
                <option
                  [value]="v.vorstellungId"
                  [selected]="v.vorstellungId === gewaehlt()?.vorstellungId"
                >
                  {{ beschriftung(v) }}
                </option>
              }
            </select>
          </mat-form-field>
          <div aria-live="polite">
            @if (einlass.einlaesse.laedt() && !einlass.einlaesse.daten()) {
              <p class="hinweis">Vorstellungen werden geladen …</p>
            } @else if (keinEinlass()) {
              <p class="hinweis">{{ keinEinlass() }}</p>
            }
          </div>
          <app-fehlermeldung
            [fehler]="ohneVorstellung() && !keinEinlass() ? 'VorstellungFehlt' : kamera.fehler()"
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
  protected readonly einlass = inject(EinlassKontrollierenFacade);
  protected readonly kamera = inject(KameraEinlassFacade);
  protected readonly auswahlFehler = AUSWAHL_FEHLER;
  protected readonly einlassFehler = EINLASS_FEHLER;
  protected readonly kameraFehler = KAMERA_FEHLER;

  private readonly jetzt = signal(Date.now());
  private geladenUm = 0;
  /** Bleibt stehen, auch wenn der Einlass inzwischen zu Ende ist. Dann lehnt das Backend ab. */
  protected readonly gewaehlt = signal<Einlass | undefined>(undefined);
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
  private readonly offene = computed(() =>
    (this.einlass.einlaesse.daten() ?? []).filter((e) => istOffen(e, this.jetzt())),
  );
  protected readonly auswahlliste = computed(() => {
    const gewaehlt = this.gewaehlt();
    const offene = this.offene();
    return !gewaehlt || offene.some((e) => e.vorstellungId === gewaehlt.vorstellungId)
      ? offene
      : [gewaehlt, ...offene];
  });
  protected readonly keinEinlass = computed(() => {
    const einlaesse = this.einlass.einlaesse.daten();
    if (!einlaesse || this.offene().length > 0) {
      return undefined;
    }
    const naechster = einlaesse
      .filter((e) => Date.parse(e.beginn) > this.jetzt())
      .sort((a, b) => a.beginn.localeCompare(b.beginn))[0];
    if (!naechster) {
      return 'Gerade ist kein Einlass, auch heute und morgen beginnt keiner mehr.';
    }
    const tag = tagVon(naechster.beginn);
    const wann = tag === tagVon(new Date(this.jetzt())) ? '' : `am ${formatiereTagLang(tag)}, `;
    const uhrzeit = uhrzeitVon(naechster.beginn);
    return `Gerade ist kein Einlass. Der nächste beginnt ${wann}um ${uhrzeit} Uhr für ${naechster.titel}, ${naechster.saalName}.`;
  });

  protected readonly gewaehlte = computed(() => {
    const gewaehlt = this.gewaehlt();
    return gewaehlt ? this.beschriftung(gewaehlt) : '';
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
    // Ist nur eine möglich, ist sie schon gewählt.
    effect(() => {
      const offene = this.offene();
      if (offene.length === 1 && !untracked(this.gewaehlt)) {
        this.gewaehlt.set(offene[0]);
        this.ohneVorstellung.set(false);
      }
    });
    void this.laden();
    const takt = setInterval(() => this.weiterstellen(), TAKT_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(takt));
  }

  protected beschriftung(v: Einlass): string {
    return `${uhrzeitVon(v.vorstellungsbeginn)} ${v.titel}, ${v.saalName}`;
  }

  protected laden(): Promise<void> {
    this.geladenUm = Date.now();
    return this.einlass.ladeEinlassAnzeigen();
  }

  /** Abgesetzte und zusätzliche Vorstellungen kommen mit dem nächsten Laden. */
  private weiterstellen(): void {
    this.jetzt.set(Date.now());
    if (Date.now() - this.geladenUm >= NEU_LADEN_MS) {
      void this.laden();
    }
  }

  protected vorstellungWaehlen(id: string): void {
    this.gewaehlt.set(this.auswahlliste().find((e) => e.vorstellungId === id));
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
    const vorstellungId = this.gewaehlt()?.vorstellungId;
    if (!vorstellungId) {
      this.ohneVorstellung.set(true);
      this.vorstellungFeld()?.nativeElement.focus();
      return;
    }
    await this.kamera.starten(vorstellungId);
  }

  protected async scannen(): Promise<void> {
    const kartennummer = this.kartennummer.value.trim();
    if (!kartennummer && this.offen() > 0) {
      // Manche Scanner schließen mit zwei Zeilenenden ab.
      return;
    }
    this.einlass.tonVorbereiten();
    const vorstellungId = this.gewaehlt()?.vorstellungId;
    this.ohneVorstellung.set(!vorstellungId);
    this.nummerFehlt.set(undefined);
    // Sofort frei für die nächste Kinokarte, sonst hängt sich der nächste Scan an.
    this.feldLeeren();
    if (this.offen() === 0) {
      this.ergebnisse.set([]);
    }
    if (!vorstellungId) {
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
    const fehler = await this.einlass.kinokarteEntwerten(kartennummer, vorstellungId);
    this.offen.update((n) => n - 1);
    this.einlass.signalGeben(!fehler);
    this.ergebnisse.update((bisher) => [...bisher, { kartennummer, fehler }]);
  }

  private feldLeeren(): void {
    this.kartennummer.setValue('');
    this.codeFeld()?.nativeElement.focus();
  }
}
