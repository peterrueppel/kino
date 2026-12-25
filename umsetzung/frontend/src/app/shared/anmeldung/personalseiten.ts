export type Rolle = 'KINOMANAGER' | 'KINOADMIN' | 'KASSENMITARBEITER' | 'EINLASSER';

export const ROLLENNAMEN: Readonly<Record<Rolle, string>> = {
  KINOMANAGER: 'Kinomanager',
  KINOADMIN: 'Kinoadmin',
  KASSENMITARBEITER: 'Kassenmitarbeiter',
  EINLASSER: 'Einlasser',
};

export interface Personalseite {
  readonly titel: string;
  readonly pfad: string;
  readonly rollen: readonly Rolle[];
}

/**
 * Seiten des Personals laut konzeption/ux/anmeldung/ux.md in der Reihenfolge der Navigation. Die erste erlaubte ist der
 * Einstieg. Durchgesetzt wird der Zugang im Backend.
 */
export const PERSONALSEITEN: readonly Personalseite[] = [
  { titel: 'Wochenplanung', pfad: '/programm/wochenplanung', rollen: ['KINOMANAGER'] },
  { titel: 'Filme', pfad: '/programm/filme', rollen: ['KINOMANAGER'] },
  { titel: 'Auslastung', pfad: '/abrechnung/auslastung', rollen: ['KINOMANAGER'] },
  { titel: 'Säle', pfad: '/saalverwaltung/saele', rollen: ['KINOADMIN'] },
  { titel: 'Wochenabrechnung', pfad: '/abrechnung/wochenabrechnung', rollen: ['KINOADMIN'] },
  { titel: 'Kasse', pfad: '/kartenverkauf/kasse', rollen: ['KASSENMITARBEITER'] },
  {
    titel: 'Kinokarten zurücknehmen',
    pfad: '/kartenverkauf/kasse/kinokarten',
    rollen: ['KASSENMITARBEITER'],
  },
  { titel: 'Einlass', pfad: '/saalbetrieb/einlass', rollen: ['EINLASSER'] },
  {
    titel: 'Ablaufpläne',
    pfad: '/saalbetrieb/ablaufplaene',
    rollen: ['KINOMANAGER', 'KINOADMIN', 'KASSENMITARBEITER', 'EINLASSER'],
  },
];

/** Unterseiten gehören zu ihrer Seite, der Tag in der Adresse zählt nicht. Unbekanntes ist niemandem erlaubt. */
export function istErlaubt(adresse: string, rollen: readonly Rolle[]): boolean {
  const pfad = adresse.split(/[?#]/)[0];
  return PERSONALSEITEN.some(
    (seite) =>
      (pfad === seite.pfad || pfad.startsWith(seite.pfad + '/')) &&
      seite.rollen.some((rolle) => rollen.includes(rolle)),
  );
}
