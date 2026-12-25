import { istErlaubt } from './personalseiten';

describe('istErlaubt', () => {
  it('zählt Unterseiten mit und übergeht den Tag in der Adresse', () => {
    expect(istErlaubt('/kartenverkauf/kasse?tag=2027-01-08', ['KASSENMITARBEITER'])).toBe(true);
    expect(istErlaubt('/kartenverkauf/kasse/vorstellung/v-1', ['KASSENMITARBEITER'])).toBe(true);
    expect(istErlaubt('/kartenverkauf/kasse/vorstellung/v-1', ['EINLASSER'])).toBe(false);
  });

  it('eine von mehreren Rollen genügt', () => {
    expect(istErlaubt('/saalbetrieb/einlass', ['KASSENMITARBEITER', 'EINLASSER'])).toBe(true);
  });

  it('lehnt Unbekanntes und Fremdes ab', () => {
    for (const adresse of [
      '',
      '/anmelden',
      '//fremd.example',
      'https://fremd.example/programm/filme',
      '/programm/filmeX',
    ]) {
      expect(istErlaubt(adresse, ['KINOMANAGER'])).toBe(false);
    }
  });
});
