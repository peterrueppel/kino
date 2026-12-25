import { HttpErrorResponse } from '@angular/common/http';

import { Abfrage, fehlerart, Vorgang } from './vorgang';

const problem = (type: string) => new HttpErrorResponse({ status: 409, error: { type } });

describe('fehlerart', () => {
  it.each([
    [problem('urn:problem:kartenverkauf:sitzplatz-bereits-vergeben'), 'SitzplatzBereitsVergeben'],
    [problem('urn:problem:validation'), 'Eingabe'],
    [problem('about:blank'), 'technisch'],
    [new HttpErrorResponse({ status: 0 }), 'technisch'],
  ])('%#: %s', (fehler, erwartet) => expect(fehlerart(fehler)).toBe(erwartet));
});

describe('Vorgang', () => {
  it('sendet nicht doppelt und verwirft den alten Fehler', async () => {
    const vorgang = new Vorgang();
    expect(await vorgang.ausfuehren(() => Promise.reject(problem('about:blank')))).toBeUndefined();
    expect(vorgang.fehler()).toBe('technisch');

    let fertig!: (wert: string) => void;
    const lauf = vorgang.ausfuehren(() => new Promise<string>((resolve) => (fertig = resolve)));
    expect(vorgang.laedt()).toBe(true);
    expect(vorgang.fehler()).toBeUndefined();
    expect(await vorgang.ausfuehren(() => Promise.resolve('zweiter'))).toBeUndefined();
    fertig('erster');
    expect(await lauf).toEqual({ wert: 'erster' });
    expect(vorgang.laedt()).toBe(false);
  });
});

describe('Abfrage', () => {
  it('eine überholte Antwort ändert nichts mehr', async () => {
    const abfrage = new Abfrage<string>();
    let alte!: (wert: string) => void;
    const erstes = abfrage.laden(() => new Promise<string>((resolve) => (alte = resolve)));
    await abfrage.laden(() => Promise.resolve('neu'));
    alte('alt');
    await erstes;
    expect(abfrage.daten()).toBe('neu');
    expect(abfrage.laedt()).toBe(false);
  });
});
