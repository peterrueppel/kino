import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';

import { formatiereGeld } from '../../../shared/geld';
import { Dialog } from '../../../shared/ui/dialog';
import { Fehlermeldung } from '../../../shared/ui/fehlermeldung';
import { Kopfzeile } from '../../../shared/ui/kopfzeile';
import { formatiereTagLang, tagVon, uhrzeitVon, hatBegonnen } from '../../../shared/zeit';
import { WochenplanErstellenFacade } from '../../application/wochenplan-erstellen.facade';
import { VorstellungPlanen } from '../../application/wochenplan-erstellen.port';
import {
  jeTag,
  PlanungsEintrag,
  VERANSTALTUNGSARTEN,
  VorstellungId,
} from '../../domain/wochenplan';
import { kinowocheAusAdresse } from '../components/kinowoche-aus-adresse';
import { KinowocheWahl } from '../components/kinowoche-wahl';
import { VorstellungPlanenDialog } from '../components/vorstellung-planen-dialog';
import { PLAN_LADEFEHLER, PLANUNG_FEHLER_OHNE_EINGABEN } from '../fehlertexte';

const ABSETZUNGSGRUND = {
  KINOMANAGER: 'Abgesetzt',
  SAALUMBAU: 'Abgesetzt wegen Saalumbaus',
} as const;

/** Wochenplan einer Kinowoche erstellen, freigeben und danach ändern. */
@Component({
  selector: 'app-wochenplanung-page',
  imports: [Dialog, Fehlermeldung, KinowocheWahl, Kopfzeile, MatButton, VorstellungPlanenDialog],
  providers: [WochenplanErstellenFacade],
  templateUrl: './wochenplanung-page.html',
  styles: `
    .einzeilig {
      white-space: nowrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WochenplanungPage {
  protected readonly facade = inject(WochenplanErstellenFacade);
  protected readonly kinowoche = kinowocheAusAdresse();

  protected readonly texte = PLANUNG_FEHLER_OHNE_EINGABEN;
  protected readonly ladefehler = PLAN_LADEFEHLER;
  protected readonly arten = VERANSTALTUNGSARTEN;
  protected readonly absetzungsgrund = ABSETZUNGSGRUND;
  protected readonly tagLang = formatiereTagLang;
  protected readonly uhrzeit = uhrzeitVon;
  protected readonly hatBegonnen = hatBegonnen;
  protected readonly geld = formatiereGeld;

  /** Nur der Plan der angezeigten Kinowoche. Beim Blättern gilt der bisherige sofort nicht mehr. */
  protected readonly wochenplan = computed(() => {
    const plan = this.facade.planung.daten();
    return plan?.ersterTag === this.kinowoche.ersterTag() ? plan : undefined;
  });
  protected readonly tage = computed(() => jeTag(this.wochenplan()?.eintraege ?? []));
  protected readonly meldung = signal('');
  /** Gerade geplante oder abgesetzte Vorstellung. */
  protected readonly hervorgehoben = signal<VorstellungId | undefined>(undefined);
  /** Fehler einer Änderung erscheinen nur dort, wo sie begonnen wurde. */
  protected readonly ort = signal<'seite' | 'planen' | 'rueckfrage'>('seite');
  /** Vorstellung, die abgesetzt werden soll, undefined beim Freigeben. */
  protected readonly absetzung = signal<PlanungsEintrag | undefined>(undefined);

  /** Kinowoche, in der die letzte Änderung begonnen wurde. */
  private readonly begonnenIn = signal('');
  /** Fehler einer Änderung, die noch in der angezeigten Kinowoche begonnen wurde. */
  protected readonly aenderungsfehler = computed(() =>
    this.begonnenIn() === this.kinowoche.ersterTag() ? this.facade.planAendern.fehler() : undefined,
  );

  private readonly planenDialog = viewChild.required(VorstellungPlanenDialog);
  private readonly rueckfrage = viewChild.required<Dialog>('rueckfrage');

  constructor() {
    let bisher = '';
    effect(() => {
      const ersterTag = this.kinowoche.ersterTag();
      untracked(() => {
        if (bisher) {
          // Offen sind sie nur, wenn über den Browser geblättert wurde. Sie gehören zur bisherigen Kinowoche.
          this.planenDialog().schliessen();
          this.rueckfrage().schliessen();
        }
        bisher = ersterTag;
        this.meldung.set('');
        this.facade.planAendern.fehlerVerwerfen();
        void this.facade.ladeWochenplanungAnzeigen(ersterTag);
      });
    });
  }

  protected laden(): void {
    void this.facade.ladeWochenplanungAnzeigen(this.kinowoche.ersterTag());
  }

  protected async anlegen(): Promise<void> {
    this.beginne('seite');
    const woche = this.kinowoche.ersterTag();
    if (await this.facade.wochenplanAnlegen(woche)) {
      this.gelungen(woche, 'Der Wochenplan ist angelegt.');
    }
  }

  protected planenOeffnen(): void {
    this.beginne('planen');
    const tag = this.kinowoche.ersterTag();
    this.auswahlLaden(tag);
    this.planenDialog().oeffnen(tag);
  }

  protected auswahlLaden(tag: string): void {
    void this.facade.ladeFilmeZurPlanungAnzeigen();
    this.saeleLaden(tag);
  }

  protected saeleLaden(tag: string): void {
    if (tag) {
      void this.facade.ladeSaeleZurPlanungAnzeigen(tag);
    }
  }

  protected async planen(command: VorstellungPlanen): Promise<void> {
    const wochenplan = this.wochenplan();
    if (!wochenplan) {
      return;
    }
    const zusatz = wochenplan.status === 'FREIGEGEBEN';
    const vorstellungId = zusatz
      ? await this.facade.zusatzvorstellungPlanen(wochenplan.wochenplanId, command)
      : await this.facade.vorstellungPlanen(wochenplan.wochenplanId, command);
    if (vorstellungId) {
      this.gelungen(
        wochenplan.ersterTag,
        zusatz ? 'Die Zusatzvorstellung ist geplant.' : 'Die Vorstellung ist geplant.',
        vorstellungId,
      );
    }
  }

  protected async entfernen(eintrag: PlanungsEintrag): Promise<void> {
    const wochenplan = this.wochenplan();
    this.beginne('seite');
    if (
      wochenplan &&
      (await this.facade.vorstellungEntfernen(wochenplan.wochenplanId, eintrag.vorstellungId))
    ) {
      this.gelungen(wochenplan.ersterTag, 'Die Vorstellung ist entfernt.');
    }
  }

  protected nachfragen(absetzung?: PlanungsEintrag): void {
    this.beginne('rueckfrage');
    this.absetzung.set(absetzung);
    this.rueckfrage().oeffnen();
  }

  protected async bestaetigen(): Promise<void> {
    const wochenplan = this.wochenplan();
    const absetzung = this.absetzung();
    if (!wochenplan) {
      return;
    }
    const gelungen = absetzung
      ? await this.facade.vorstellungAbsetzen(wochenplan.wochenplanId, absetzung.vorstellungId)
      : await this.facade.wochenplanFreigeben(wochenplan.wochenplanId);
    if (gelungen) {
      this.gelungen(
        wochenplan.ersterTag,
        absetzung ? 'Die Vorstellung ist abgesetzt.' : 'Der Wochenplan ist freigegeben.',
        absetzung?.vorstellungId,
      );
    }
  }

  /** „Pulp Fiction am Freitag, 08.01.2027 um 20:00 Uhr in Saal 1“ */
  protected beschreibung(e: PlanungsEintrag): string {
    return `${e.titel} am ${formatiereTagLang(tagVon(e.beginn))} um ${uhrzeitVon(e.beginn)} Uhr in ${e.saalName}`;
  }

  private beginne(ort: 'seite' | 'planen' | 'rueckfrage'): void {
    this.facade.planAendern.fehlerVerwerfen();
    this.meldung.set('');
    this.hervorgehoben.set(undefined);
    this.ort.set(ort);
    this.begonnenIn.set(this.kinowoche.ersterTag());
  }

  /** Wurde inzwischen geblättert, gehört die Meldung nicht zur angezeigten Kinowoche. */
  private gelungen(woche: string, meldung: string, vorstellungId?: VorstellungId): void {
    if (woche !== this.kinowoche.ersterTag()) {
      return;
    }
    this.planenDialog().schliessen();
    this.rueckfrage().schliessen();
    this.meldung.set(meldung);
    this.hervorgehoben.set(vorstellungId);
    this.laden();
  }
}
