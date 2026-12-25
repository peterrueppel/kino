import {
  erfuelltInv1Laufzeit,
  erfuelltInv2Filmtitel,
  formatiereAltersfreigabe,
  formatiereDauer,
  formatiereLaufzeit,
  laufzeitAusMinuten,
} from './film';

describe('Film', () => {
  it('INV-1 UngueltigeLaufzeit: die Laufzeit ist positiv und höchstens 6 Stunden', () => {
    expect([-1, 0, 361].map(erfuelltInv1Laufzeit)).toEqual([false, false, false]);
    expect([1, 154, 360].map(erfuelltInv1Laufzeit)).toEqual([true, true, true]);
  });

  it('INV-2 FilmtitelFehlt: der Titel ist nicht leer', () => {
    expect(erfuelltInv2Filmtitel('')).toBe(false);
    expect(erfuelltInv2Filmtitel('   ')).toBe(false);
    expect(erfuelltInv2Filmtitel('Pulp Fiction')).toBe(true);
  });

  it('bildet die Laufzeit nach ISO-8601 ab und zeigt sie in Stunden und Minuten', () => {
    expect(laufzeitAusMinuten(154)).toBe('PT154M');
    expect(formatiereLaufzeit(154)).toBe('2 Std. 34 Min.');
  });

  it.each([
    ['PT154M', '154 Min.'],
    ['PT2H34M', '154 Min.'],
    ['PT3H', '180 Min.'],
    ['PT1H57M15S', '117 Min. 15 Sek.'],
    ['PT45S', '45 Sek.'],
    ['PT90S', '1 Min. 30 Sek.'],
    ['PT1H0.4S', '60 Min.'],
    ['P1DT1M', '1441 Min.'],
    ['PT0S', '0 Min.'],
    ['unlesbar', 'unlesbar'],
  ])('zeigt die Dauer %s als „%s“', (dauer, text) => {
    expect(formatiereDauer(dauer)).toBe(text);
  });

  it('zeigt die Altersfreigabe FSK16 als „FSK 16“', () => {
    expect(formatiereAltersfreigabe('FSK16')).toBe('FSK 16');
  });
});
