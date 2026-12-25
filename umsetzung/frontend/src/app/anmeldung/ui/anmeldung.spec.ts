import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AnmeldungPort } from '../../shared/anmeldung/anmeldung.port';
import {
  bemerktAbgelaufeneAnmeldung,
  nurFuerPersonal,
  nurOhneAnmeldung,
} from '../../shared/anmeldung/zugang';
import { Api } from '../../shared/api';
import { Kopfzeile } from '../../shared/ui/kopfzeile';
import { ergaenzeDialog } from '../../../testing/dialog';
import { problem } from '../../../testing/problem';
import { AnmeldenPage } from './anmelden-page/anmelden-page';
import { KeinZugangPage } from './kein-zugang-page/kein-zugang-page';

@Component({ imports: [Kopfzeile], template: '<app-kopfzeile /><h1>Seite</h1>' })
class Personalseite {}

const seite = (path: string) => ({
  path,
  component: Personalseite,
  canActivate: [nurFuerPersonal],
});
const routes: Routes = [
  seite('programm/filme'),
  seite('programm/wochenplanung'),
  seite('saalbetrieb/einlass'),
  seite('saalbetrieb/ablaufplaene'),
  { path: 'anmelden', component: AnmeldenPage, canActivate: [nurOhneAnmeldung] },
  { path: 'kein-zugang', component: KeinZugangPage },
];

describe('Anmeldung', () => {
  const port = { anzeigen: vi.fn(), anmelden: vi.fn(), abmelden: vi.fn() };
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  beforeEach(async () => {
    ergaenzeDialog();
    vi.resetAllMocks();
    document.body.replaceChildren();
    port.anzeigen.mockResolvedValue({ rollen: [] });
    port.anmelden.mockImplementation(async (benutzername: string) => {
      const rolle = benutzername === 'einlass' ? 'EINLASSER' : 'KINOMANAGER';
      port.anzeigen.mockResolvedValue({ benutzername, rollen: [rolle] });
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([bemerktAbgelaufeneAnmeldung])),
        provideHttpClientTesting(),
        { provide: AnmeldungPort, useValue: port },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
  });

  const element = () => harness.fixture.nativeElement as HTMLElement;
  const text = () => (element().textContent ?? '').replace(/\s+/g, ' ');
  const adresse = () => TestBed.inject(Router).url;
  const felder = () => Array.from(element().querySelectorAll('input'));
  const navigation = () =>
    Array.from(element().querySelectorAll('nav a')).map((a) => a.textContent?.trim());

  const knopf = (name: string) =>
    Array.from(element().querySelectorAll('button')).find((b) => b.textContent?.trim() === name)!;

  async function ruhe() {
    for (let i = 0; i < 3; i++) {
      await harness.fixture.whenStable();
      harness.detectChanges();
    }
  }
  async function oeffne(ziel: string) {
    await harness.navigateByUrl(ziel);
    await ruhe();
  }
  async function melde(name: string, passwort: string) {
    [name, passwort].forEach((wert, i) => {
      felder()[i].value = wert;
      felder()[i].dispatchEvent(new Event('input'));
    });
    element().querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await ruhe();
  }

  it('führt nach der Anmeldung auf die gewünschte Seite', async () => {
    await oeffne('/programm/filme?x=1');
    expect(adresse()).toBe('/anmelden?zurueck=%2Fprogramm%2Ffilme%3Fx%3D1');
    expect(document.activeElement).toBe(felder()[0]);

    await melde(' kinomanager ', 'geheim');
    expect(port.anmelden).toHaveBeenCalledWith('kinomanager', 'geheim');
    expect(adresse()).toBe('/programm/filme?x=1');
    expect(navigation()).toEqual(['Wochenplanung', 'Filme', 'Auslastung', 'Ablaufpläne']);
    expect(knopf('kinomanager')).toBeDefined();
  });

  it.each([
    [['KASSENMITARBEITER'], 'Deine Rolle', ['Kassenmitarbeiter']],
    [['KINOMANAGER', 'EINLASSER'], 'Deine Rollen', ['Kinomanager', 'Einlasser']],
  ])('zeigt die Rollen erst im Dialog zum Benutzer: %s', async (rollen, beschriftung, namen) => {
    port.anzeigen.mockResolvedValue({ benutzername: 'm', rollen });
    await oeffne('/saalbetrieb/ablaufplaene');
    const dialog = element().querySelector('dialog')!;
    expect(dialog.open).toBe(false);

    knopf('m').click();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('h2')?.textContent).toBe('Angemeldet als m');
    expect(dialog.querySelector('p')?.textContent).toBe(beschriftung);
    expect(Array.from(dialog.querySelectorAll('li')).map((l) => l.textContent)).toEqual(namen);

    knopf('Schließen').click();
    expect(dialog.open).toBe(false);
  });

  it('führt zum Einstieg der Rolle, wenn die gewünschte Seite nicht dazugehört', async () => {
    await oeffne('/anmelden?zurueck=https:%2F%2Ffremd.example');
    await melde('einlass', 'geheim');
    expect(adresse()).toBe('/saalbetrieb/einlass');
    expect(navigation()).toEqual(['Einlass', 'Ablaufpläne']);
  });

  it('fehlende Angaben stehen am Feld', async () => {
    await oeffne('/anmelden');
    await melde(' ', '');
    expect(text()).toContain('Gib deinen Benutzernamen ein.');
    expect(text()).toContain('Gib dein Passwort ein.');
    expect(document.activeElement).toBe(felder()[0]);
    expect(port.anmelden).not.toHaveBeenCalled();
  });

  it('leert nach falschen Angaben nur das Passwort', async () => {
    port.anmelden.mockRejectedValue(problem('anmeldung:falsche-angaben', 401));
    await oeffne('/anmelden');
    await melde('kasse', 'falsch');
    expect(text()).toContain('Benutzername oder Passwort ist falsch.');
    expect(felder().map((f) => f.value)).toEqual(['kasse', '']);
    expect(document.activeElement).toBe(felder()[1]);
  });

  it.each([
    [problem('anmeldung:zu-viele-fehlversuche', 429), 'Zu viele Fehlversuche.'],
    [new Error('Netz'), 'Die Anmeldung ist gerade nicht möglich.'],
  ])('lässt die Eingaben stehen: %s', async (fehler, erwartet) => {
    port.anmelden.mockRejectedValue(fehler);
    await oeffne('/anmelden');
    await melde('kasse', 'geheim');
    expect(text()).toContain(erwartet);
    expect(felder().map((f) => f.value)).toEqual(['kasse', 'geheim']);
  });

  it('zeigt bei einer Seite einer anderen Rolle den Weg zurück', async () => {
    port.anzeigen.mockResolvedValue({ benutzername: 'einlass', rollen: ['EINLASSER'] });
    await oeffne('/programm/filme');
    expect(text()).toContain('Diese Seite gehört nicht zu deinen Aufgaben. Zu „Einlass“');
    expect(element().querySelector('main a')?.getAttribute('href')).toBe('/saalbetrieb/einlass');
  });

  it('bemerkt eine abgelaufene Anmeldung einmal und kommt danach zurück', async () => {
    port.anzeigen.mockResolvedValue({ benutzername: 'm', rollen: ['KINOMANAGER'] });
    await oeffne('/programm/filme');
    const aufrufe = ['/api/a', '/api/b'].map((pfad) => TestBed.inject(Api).hole(pfad));
    for (const pfad of ['/api/a', '/api/b']) {
      http.expectOne(pfad).flush({}, { status: 401, statusText: 'Unauthorized' });
    }
    await Promise.allSettled(aufrufe);
    await ruhe();
    expect(adresse()).toBe('/anmelden?zurueck=%2Fprogramm%2Ffilme');
    expect(text()).toContain('Deine Anmeldung ist abgelaufen.');
    await melde('m', 'geheim');
    expect(adresse()).toBe('/programm/filme');
  });

  it('meldet ab, bei einem Fehler bleibt die Seite stehen', async () => {
    port.anzeigen.mockResolvedValue({ benutzername: 'm', rollen: ['KINOMANAGER'] });
    await oeffne('/programm/filme');
    port.abmelden.mockRejectedValueOnce(new Error('Netz'));
    knopf('Abmelden').click();
    await ruhe();
    expect(text()).toContain('Abmelden hat nicht geklappt.');
    expect(adresse()).toBe('/programm/filme');

    port.anzeigen.mockResolvedValue({ rollen: [] });
    knopf('Abmelden').click();
    await ruhe();
    expect(adresse()).toBe('/anmelden');
    expect(text()).not.toContain('abgelaufen');
  });

  it('schickt Angemeldete von der Anmeldeseite zu ihrem Einstieg', async () => {
    port.anzeigen.mockResolvedValue({ benutzername: 'e', rollen: ['EINLASSER'] });
    await oeffne('/anmelden');
    expect(adresse()).toBe('/saalbetrieb/einlass');
  });
});
