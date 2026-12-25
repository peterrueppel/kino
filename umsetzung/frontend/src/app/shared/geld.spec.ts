import { formatiereGeld, leseEuro, mal } from './geld';

describe('Geldbetrag', () => {
  it('liest, rechnet und formatiert ohne Rundungsfehler', () => {
    expect(leseEuro('11,5')).toEqual({ betrag: '11.50', waehrung: 'EUR' });
    expect(leseEuro('-1')).toBeUndefined();
    expect(leseEuro('11,555')).toBeUndefined();
    expect(formatiereGeld(mal({ betrag: '8.35', waehrung: 'EUR' }, 3))).toBe('25,05 €');
  });
});
