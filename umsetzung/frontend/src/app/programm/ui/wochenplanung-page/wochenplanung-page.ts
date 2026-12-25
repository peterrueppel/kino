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
import { formatiereTagLang, tagVon, uhrzeitVon } from '../../../shared/zeit';
import { WochenplanErstellenFacade } from '../../application/wochenplan-erstellen.facade';
import { VorstellungPlanen } from '../../application/wochenplan-erstellen.port';
import { jeTag, PlanungsEintrag, VERANSTALTUNGSARTEN } from '../../domain/wochenplan';
import { kinowocheAusAdresse } from '../components/kinowoche-aus-adresse';
import { KinowocheWahl } from '../components/kinowoche-wahl';
import { VorstellungPlanenDialog } from '../components/vorstellung-planen-dialog';
import { PLAN_LADEFEHLER, PLANUNG_FEHLER } from '../fehlertexte';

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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WochenplanungPage {
  protected readonly facade = inject(WochenplanErstellenFacade);
  protected readonly kinowoche = kinowocheAusAdresse();

  protected readonly texte = PLANUNG_FEHLER;
  protected readonly ladefehler = PLAN_LADEFEHLER;
  protected readonly arten = VERANSTALTUNGSARTEN;
  protected readonly absetzungsgrund = ABSETZUNGSGRUND;
  protected readonly tagLang = formatiereTagLang;
  protected readonly uhrzeit = uhrzeitVon;
  protected readonly geld = formatiereGeld;

  protected readonly wochenplan = this.facade.planung.daten;
  protected readonly tage = computed(() => jeTag(this.wochenplan()?.eintraege ?? []));
  protected readonly meldung = signal('');
  /** Fehler einer Änderung erscheinen nur dort, wo sie begonnen wurde. */
  protected readonly ort = signal<'seite' | 'planen' | 'rueckfrage'>('seite');
  /** Vorstellung, die abgesetzt werden soll, undefined beim Freigeben. */
  protected readonly absetzung = signal<PlanungsEintrag | undefined>(undefined);

  private readonly planenDialog = viewChild.required(VorstellungPlanenDialog);
  private readonly rueckfrage = viewChild.required<Dialog>('rueckfrage');

  constructor() {
    effect(() => {
      const ersterTag = this.kinowoche.ersterTag();
      untracked(() => {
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
    if (await this.facade.wochenplanAnlegen(this.kinowoche.ersterTag())) {
      this.gelungen('Der Wochenplan ist angelegt.');
    }
  }

  protected planenOeffnen(): void {
    this.beginne('planen');
    const tag = this.kinowoche.ersterTag();
    void this.facade.ladeFilmeZurPlanungAnzeigen();
    this.saeleLaden(tag);
    this.planenDialog().oeffnen(tag);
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
    const gelungen = zusatz
      ? await this.facade.zusatzvorstellungPlanen(wochenplan.wochenplanId, command)
      : await this.facade.vorstellungPlanen(wochenplan.wochenplanId, command);
    if (gelungen) {
      this.planenDialog().schliessen();
      this.gelungen(zusatz ? 'Die Zusatzvorstellung ist geplant.' : 'Die Vorstellung ist geplant.');
    }
  }

  protected async entfernen(eintrag: PlanungsEintrag): Promise<void> {
    const wochenplan = this.wochenplan();
    this.beginne('seite');
    if (
      wochenplan &&
      (await this.facade.vorstellungEntfernen(wochenplan.wochenplanId, eintrag.vorstellungId))
    ) {
      this.gelungen('Die Vorstellung ist entfernt.');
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
      this.rueckfrage().schliessen();
      this.gelungen(
        absetzung ? 'Die Vorstellung ist abgesetzt.' : 'Der Wochenplan ist freigegeben.',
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
    this.ort.set(ort);
  }

  private gelungen(meldung: string): void {
    this.meldung.set(meldung);
    this.laden();
  }
}
