import {
  erfuelltInv1Laufzeit,
  erfuelltInv2Filmtitel,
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
});
