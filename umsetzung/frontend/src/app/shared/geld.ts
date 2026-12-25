export interface Geldbetrag {
  /** Dezimalzahl mit Punkt, z. B. 11.00 */
  readonly betrag: string;
  readonly waehrung: string;
}

/** 11.00 EUR wird zu „11,00 €“. */
export function formatiereGeld({ betrag, waehrung }: Geldbetrag): string {
  return `${betrag.replace('.', ',')} ${waehrung === 'EUR' ? '€' : waehrung}`;
}

/** Rechnet in Cent, damit nichts gerundet wird. */
export function mal({ betrag, waehrung }: Geldbetrag, anzahl: number): Geldbetrag {
  const cent = Math.round(Number(betrag) * 100) * anzahl;
  return { betrag: `${Math.floor(cent / 100)}.${String(cent % 100).padStart(2, '0')}`, waehrung };
}

/** Liest „11“, „11,5“ oder „11.00“ als Betrag in Euro, undefined bei anderem. */
export function leseEuro(text: string): Geldbetrag | undefined {
  const teile = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(text.trim());
  return teile
    ? { betrag: `${teile[1]}.${(teile[2] ?? '').padEnd(2, '0')}`, waehrung: 'EUR' }
    : undefined;
}
