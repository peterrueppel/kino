import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ergaenzeDialog } from '../../../../testing/dialog';
import { WochenplanErstellenPort } from '../../application/wochenplan-erstellen.port';
import { FilmId } from '../../domain/film';
import { FilmePage } from './filme-page';
import { niemandAngemeldet } from '../../../../testing/anmeldung';

describe('Seite Filme: FilmAnlegen', () => {
  const port = {
    filmAnlegen: vi.fn<WochenplanErstellenPort['filmAnlegen']>(),
    filmeZurPlanungAnzeigen: vi.fn<WochenplanErstellenPort['filmeZurPlanungAnzeigen']>(),
  };
  let fixture: ComponentFixture<FilmePage>;
  let seite: HTMLElement;

  beforeAll(ergaenzeDialog);

  beforeEach(async () => {
    port.filmAnlegen.mockReset().mockResolvedValue('1' as FilmId);
    port.filmeZurPlanungAnzeigen.mockReset().mockResolvedValue([]);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        niemandAngemeldet,
        { provide: WochenplanErstellenPort, useValue: port },
      ],
    });
    fixture = TestBed.createComponent(FilmePage);
    seite = fixture.nativeElement;
    document.body.appendChild(seite);
    await fixture.whenStable();
  });

  afterEach(() => seite.remove());

  const element = <T extends HTMLElement>(auswahl: string) => seite.querySelector<T>(auswahl) as T;
  const knopf = (text: string) =>
    Array.from(seite.querySelectorAll('button')).find(
      (k) => k.textContent?.trim() === text,
    ) as HTMLButtonElement;
  const dialog = () => element<HTMLDialogElement>('dialog');
  const meldung = () => element('[role=status]').textContent?.trim();

  async function klicke(text: string): Promise<void> {
    knopf(text).click();
    await fixture.whenStable();
  }

  async function gibEin(titel: string, laufzeit: string, fsk?: string): Promise<void> {
    for (const [auswahl, wert] of [
      ['#titel', titel],
      ['#laufzeit', laufzeit],
    ]) {
      const feld = element<HTMLInputElement>(auswahl);
      feld.value = wert;
      feld.dispatchEvent(new Event('input'));
    }
    if (fsk) {
      Array.from(seite.querySelectorAll('mat-radio-button'))
        .find((r) => r.textContent?.trim() === fsk)
        ?.querySelector('input')
        ?.click();
    }
    await fixture.whenStable();
  }

  function erwarteFehler(feld: string, fehlerId: string, text: string): void {
    expect(element(`#${fehlerId}`).textContent?.trim()).toBe(text);
    expect(element(feld).getAttribute('aria-describedby')).toContain(fehlerId);
  }

  it('Ausgangslage: Knopf „Neuer Film“, keine Meldung, Dialog geschlossen', () => {
    expect(element('h1').textContent).toBe('Filme');
    expect(knopf('Neuer Film')).toBeDefined();
    expect(dialog().open).toBe(false);
    expect(meldung()).toBe('');
  });

  it('öffnet den Dialog mit Fokus auf „Titel“ und ohne vorbelegte Altersfreigabe', async () => {
    await klicke('Neuer Film');

    expect(dialog().open).toBe(true);
    expect(document.activeElement).toBe(element('#titel'));
    expect(seite.querySelectorAll('input[type=radio]')).toHaveLength(5);
    expect(seite.querySelector('input[type=radio]:checked')).toBeNull();
    expect(element('#laufzeit-hilfe').textContent).toBe('Höchstens 360 Minuten');
  });

  it('zeigt bei gültiger Laufzeit die Umrechnung', async () => {
    await klicke('Neuer Film');
    await gibEin('', '154');
    expect(element('#laufzeit-hilfe').textContent).toBe('entspricht 2 Std. 34 Min.');

    await gibEin('', '361');
    expect(element('#laufzeit-hilfe').textContent).toBe('Höchstens 360 Minuten');
  });

  it('Erfolg: legt den Film an, schließt den Dialog, bestätigt und setzt den Fokus zurück', async () => {
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', '154', 'FSK 16');
    await klicke('Film anlegen');

    expect(port.filmAnlegen).toHaveBeenCalledWith({
      titel: 'Pulp Fiction',
      laufzeit: 'PT154M',
      altersfreigabe: 'FSK16',
    });
    expect(dialog().open).toBe(false);
    expect(meldung()).toBe('Film „Pulp Fiction“ wurde angelegt.');
    expect(document.activeElement).toBe(knopf('Neuer Film'));
  });

  it('lädt: gesperrter Knopf „Wird angelegt …“, der Dialog lässt sich nicht abbrechen', async () => {
    let fertig!: (id: FilmId) => void;
    port.filmAnlegen.mockReturnValue(new Promise<FilmId>((resolve) => (fertig = resolve)));
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', '154', 'FSK 16');
    knopf('Film anlegen').click();
    fixture.detectChanges();

    expect(knopf('Wird angelegt …').disabled).toBe(true);
    expect(knopf('Abbrechen').disabled).toBe(true);
    const escape = new Event('cancel', { cancelable: true });
    dialog().dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);

    fertig('1' as FilmId);
    await fixture.whenStable();
    expect(dialog().open).toBe(false);
  });

  it('Abbrechen verwirft die Eingaben, beim nächsten Öffnen ist der Dialog leer', async () => {
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', '154', 'FSK 16');
    await klicke('Abbrechen');
    expect(dialog().open).toBe(false);
    expect(document.activeElement).toBe(knopf('Neuer Film'));

    await klicke('Neuer Film');
    expect(element<HTMLInputElement>('#titel').value).toBe('');
    expect(element<HTMLInputElement>('#laufzeit').value).toBe('');
    expect(seite.querySelector('input[type=radio]:checked')).toBeNull();
    expect(port.filmAnlegen).not.toHaveBeenCalled();
  });

  it('FilmtitelFehlt (INV-2): Fehler am Feld Titel, ohne Aufruf', async () => {
    await klicke('Neuer Film');
    await gibEin('   ', '154', 'FSK 16');
    await klicke('Film anlegen');

    erwarteFehler('#titel', 'titel-fehler', 'Der Titel fehlt. Gib den Titel des Films ein.');
    expect(document.activeElement).toBe(element('#titel'));
    expect(port.filmAnlegen).not.toHaveBeenCalled();
  });

  it.each(['0', '-5', '361'])(
    'UngueltigeLaufzeit (INV-1): %s Minuten wird am Feld Laufzeit gemeldet',
    async (minuten) => {
      await klicke('Neuer Film');
      await gibEin('Pulp Fiction', minuten, 'FSK 16');
      await klicke('Film anlegen');

      erwarteFehler(
        '#laufzeit',
        'laufzeit-fehler',
        'Die Laufzeit ist ungültig. Sie muss zwischen 1 und 360 Minuten liegen.',
      );
      expect(document.activeElement).toBe(element('#laufzeit'));
      expect(port.filmAnlegen).not.toHaveBeenCalled();
    },
  );

  it('INV-1 Grenzfall: genau 360 Minuten wird gesendet', async () => {
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', '360', 'FSK 16');
    await klicke('Film anlegen');

    expect(port.filmAnlegen).toHaveBeenCalledWith(expect.objectContaining({ laufzeit: 'PT360M' }));
  });

  it.each(['', '1.5'])('Laufzeit „%s“ ist keine ganze Zahl', async (minuten) => {
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', minuten, 'FSK 16');
    await klicke('Film anlegen');

    erwarteFehler('#laufzeit', 'laufzeit-fehler', 'Gib die Laufzeit in ganzen Minuten ein.');
    expect(port.filmAnlegen).not.toHaveBeenCalled();
  });

  it('keine Altersfreigabe: Fehler an der Auswahl mit Fokus auf der ersten', async () => {
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', '154');
    await klicke('Film anlegen');

    erwarteFehler('mat-radio-group', 'altersfreigabe-fehler', 'Wähle eine Altersfreigabe.');
    expect(document.activeElement).toBe(element('input[type=radio]'));
    expect(port.filmAnlegen).not.toHaveBeenCalled();
  });

  it.each([
    [
      'FilmtitelFehlt',
      'filmtitel-fehlt',
      '#titel',
      'titel-fehler',
      'Der Titel fehlt. Gib den Titel des Films ein.',
    ],
    [
      'UngueltigeLaufzeit',
      'ungueltige-laufzeit',
      '#laufzeit',
      'laufzeit-fehler',
      'Die Laufzeit ist ungültig. Sie muss zwischen 1 und 360 Minuten liegen.',
    ],
  ])('409 %s: Fehler am Feld, Eingaben bleiben', async (_, code, feld, fehlerId, text) => {
    port.filmAnlegen.mockRejectedValue(
      new HttpErrorResponse({ status: 409, error: { type: `urn:problem:programm:${code}` } }),
    );
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', '154', 'FSK 16');
    await klicke('Film anlegen');

    erwarteFehler(feld, fehlerId, text);
    expect(document.activeElement).toBe(element(feld));
    expect(dialog().open).toBe(true);
    expect(element<HTMLInputElement>('#titel').value).toBe('Pulp Fiction');
  });

  it('technischer Fehler: Meldung im Dialog, „Erneut versuchen“ sendet dieselben Eingaben', async () => {
    port.filmAnlegen.mockRejectedValueOnce(new HttpErrorResponse({ status: 500 }));
    await klicke('Neuer Film');
    await gibEin('Pulp Fiction', '154', 'FSK 16');
    await klicke('Film anlegen');

    expect(element('dialog [role=alert] p').textContent).toBe(
      'Der Film konnte nicht angelegt werden. Deine Eingaben bleiben erhalten.',
    );
    expect(dialog().open).toBe(true);
    expect(document.activeElement).toBe(knopf('Erneut versuchen'));

    await klicke('Erneut versuchen');
    expect(port.filmAnlegen).toHaveBeenCalledTimes(2);
    expect(port.filmAnlegen.mock.calls[1]).toEqual(port.filmAnlegen.mock.calls[0]);
    expect(dialog().open).toBe(false);
  });
});
