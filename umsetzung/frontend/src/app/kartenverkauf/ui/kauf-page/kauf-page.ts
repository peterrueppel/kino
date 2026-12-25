import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { formatiereGeld, mal } from '../../../shared/geld';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { fehlerfokus, Feldfehler } from '../../../shared/ui/feldfehler';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTagLang, tagVon, uhrzeitVon } from '../../../shared/zeit';
import { KinokartenKaufenFacade } from '../../application/kinokarten-kaufen.facade';
import {
  Auftragsnummer,
  formatiereSitzplaetze,
  formatiereSitzplatz,
  HOECHSTENS_SITZPLAETZE,
  istGleich,
  ReservierungId,
  Sitzplatz,
  Vertriebsweg,
  Zahlungsart,
} from '../../domain/verkauf';
import { Auftrag } from '../components/auftrag';
import { Platzauswahl } from '../components/platzauswahl';
import { KAUF_FEHLER, PLAN_FEHLER, VORSCHLAG_FEHLER } from '../fehlertexte';

const PLATZ_NEU_WAEHLEN = [
  'SitzplatzBereitsVergeben',
  'ReservierungAbgelaufen',
  'VorstellungNichtBuchbar',
];

/** Hält die reservierten Plätze fest, unabhängig von der Auswahl im Belegungsplan. */
interface Reservierung {
  readonly id: ReservierungId;
  readonly plaetze: readonly Sitzplatz[];
  readonly bis: string;
}

/** Ein Kaufprozess für alle: Plätze wählen, bezahlen, Kinokarten erhalten. */
@Component({
  selector: 'app-kauf-page',
  imports: [
    Auftrag,
    Fehlermeldung,
    Feldfehler,
    Kopfzeile,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    Platzauswahl,
    ReactiveFormsModule,
    RouterLink,
  ],
  providers: [KinokartenKaufenFacade],
  templateUrl: './kauf-page.html',
  styles: `
    .bezahlen {
      max-width: 35rem;
    }
    [tabindex='-1']:focus {
      outline: none;
    }
    .naechster {
      margin: 0 0 1rem;
    }
    @media print {
      .naechster {
        display: none;
      }
    }
    .anzahl {
      width: 9rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KaufPage {
  protected readonly facade = inject(KinokartenKaufenFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly parameter = toSignal(this.route.paramMap, { requireSync: true });

  protected readonly vertriebsweg: Vertriebsweg = this.route.snapshot.data['vertriebsweg'];
  private readonly vorstellungId = computed(() => this.parameter().get('id') ?? '');

  protected readonly planFehler = PLAN_FEHLER;
  protected readonly vorschlagFehler = VORSCHLAG_FEHLER;
  protected readonly kaufFehler = KAUF_FEHLER;
  protected readonly geld = formatiereGeld;
  protected readonly platz = formatiereSitzplatz;
  protected readonly plaetze = formatiereSitzplaetze;
  protected readonly tagVon = tagVon;
  protected readonly hoechstens = HOECHSTENS_SITZPLAETZE;

  protected readonly auswahl = signal<readonly Sitzplatz[]>([]);
  protected readonly hinweis = signal('');
  protected readonly reservierung = signal<Reservierung | undefined>(undefined);
  protected readonly auftragsnummer = signal<Auftragsnummer | undefined>(undefined);
  protected readonly eingabefehler = signal<'EmailFehlt' | undefined>(undefined);

  protected readonly plan = this.facade.belegungsplan.daten;
  protected readonly beginn = computed(() => {
    const beginn = this.plan()?.beginn;
    return beginn ? `${formatiereTagLang(tagVon(beginn))}, ${uhrzeitVon(beginn)} Uhr` : '';
  });
  protected readonly gesamtpreis = computed(() => {
    const plan = this.plan();
    const plaetze = this.reservierung()?.plaetze ?? this.auswahl();
    return plan ? formatiereGeld(mal(plan.kartenpreis, plaetze.length)) : '';
  });
  /** Solange ein Vorschlag oder eine Reservierung läuft, steht die Auswahl fest. */
  protected readonly gesperrt = computed(
    () => this.facade.vorschlag.laedt() || this.facade.kauf.laedt(),
  );
  private readonly fehler = computed(() => this.eingabefehler() ?? this.facade.kauf.fehler());
  /** „Eingabe“ heißt beim Bezahlen, dass die E-Mail-Adresse ungültig ist. */
  protected readonly emailFehler = computed(() => {
    const fehler = this.fehler();
    return this.reservierung() && (fehler === 'EmailFehlt' || fehler === 'Eingabe')
      ? KAUF_FEHLER[fehler]
      : undefined;
  });
  protected readonly uebrigerFehler = computed(() =>
    this.emailFehler() ? undefined : this.fehler(),
  );
  private readonly fokussiereFehler = fehlerfokus();

  protected readonly anzahl = new FormControl(2, { nonNullable: true });
  protected readonly zahlung = new FormGroup({
    zahlungsart: new FormControl<Zahlungsart>('UNBAR', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true }),
  });

  private readonly platzauswahl = viewChild(Platzauswahl);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  /** Zugleich die id des Elements, das beim Wechsel den Fokus erhält. */
  private readonly schritt = computed(() =>
    this.auftragsnummer() ? 'fertig' : this.reservierung() ? 'bezahlen' : 'platzwahl',
  );

  constructor() {
    effect(() => void this.facade.ladeBelegungsplanAnzeigen(this.vorstellungId()));
    let bisher = this.schritt();
    effect(() => {
      const schritt = this.schritt();
      if (schritt !== bisher) {
        // Der gedrückte Knopf ist verschwunden, ohne neues Ziel ginge der Fokus verloren.
        afterNextRender(
          { write: () => this.element.querySelector<HTMLElement>(`#${schritt}`)?.focus() },
          { injector: this.injector },
        );
      }
      bisher = schritt;
    });
  }

  protected planLaden(): Promise<void> {
    return this.facade.ladeBelegungsplanAnzeigen(this.vorstellungId());
  }

  protected umschalten(platz: Sitzplatz): void {
    this.hinweis.set('');
    this.facade.vorschlag.fehlerVerwerfen();
    this.facade.kauf.fehlerVerwerfen();
    const ohne = this.auswahl().filter((p) => !istGleich(p, platz));
    if (ohne.length < this.auswahl().length) {
      this.auswahl.set(ohne);
    } else if (ohne.length === HOECHSTENS_SITZPLAETZE) {
      this.hinweis.set(`Mehr als ${HOECHSTENS_SITZPLAETZE} Plätze gehen nicht in einem Kauf.`);
    } else {
      this.auswahl.set([...ohne, platz]);
    }
  }

  protected async vorschlagen(): Promise<void> {
    this.hinweis.set('');
    this.facade.vorschlag.fehlerVerwerfen();
    const anzahl = this.anzahl.value;
    if (!Number.isInteger(anzahl) || anzahl < 1 || anzahl > HOECHSTENS_SITZPLAETZE) {
      this.hinweis.set(`Gib eine Anzahl von 1 bis ${HOECHSTENS_SITZPLAETZE} ein.`);
      return;
    }
    const plaetze = await this.facade.plaetzeVorschlagen(this.vorstellungId(), anzahl);
    if (plaetze) {
      this.auswahl.set(plaetze);
      this.platzauswahl()?.zeigeAuswahl();
      if (plaetze.length === 0) {
        this.hinweis.set(`Es gibt keine ${anzahl} freien Plätze nebeneinander.`);
      }
    }
  }

  protected async reservieren(): Promise<void> {
    this.facade.vorschlag.fehlerVerwerfen();
    const plaetze = this.auswahl();
    const reservierung = await this.facade.sitzplaetzeReservieren(this.vorstellungId(), plaetze);
    if (reservierung) {
      this.zahlung.reset();
      this.reservierung.set({
        id: reservierung.reservierungId,
        plaetze,
        bis: uhrzeitVon(reservierung.gueltigBis),
      });
    } else {
      this.neuWaehlen();
    }
  }

  protected async bezahlen(): Promise<void> {
    const reservierung = this.reservierung();
    const { zahlungsart, email } = this.zahlung.getRawValue();
    this.eingabefehler.set(
      this.vertriebsweg === 'ONLINE' && !email.trim() ? 'EmailFehlt' : undefined,
    );
    if (!reservierung || this.eingabefehler()) {
      this.fokussiereFehler();
      return;
    }
    const auftragsnummer = await this.facade.kaufAbschliessen(this.vorstellungId(), {
      reservierungId: reservierung.id,
      vertriebsweg: this.vertriebsweg,
      zahlungsart,
      email: email.trim() || undefined,
    });
    if (auftragsnummer) {
      this.auftragsnummer.set(auftragsnummer);
    } else {
      this.fokussiereFehler();
      this.neuWaehlen();
    }
  }

  protected async abbrechen(): Promise<void> {
    const reservierung = this.reservierung();
    this.eingabefehler.set(undefined);
    if (reservierung && (await this.facade.kaufAbbrechen(this.vorstellungId(), reservierung.id))) {
      this.reservierung.set(undefined);
      this.auswahl.set([]);
      void this.planLaden();
    }
  }

  /** Zurück zur Platzwahl mit aktuellem Plan, wenn die gewählten Plätze nicht mehr zu haben sind. */
  private neuWaehlen(): void {
    if (PLATZ_NEU_WAEHLEN.includes(this.facade.kauf.fehler() ?? '')) {
      this.reservierung.set(undefined);
      this.auswahl.set([]);
      void this.planLaden();
    }
  }
}
