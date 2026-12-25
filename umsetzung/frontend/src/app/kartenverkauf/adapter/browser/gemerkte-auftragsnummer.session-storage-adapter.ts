import { Injectable } from '@angular/core';

import { GemerkteAuftragsnummerPort } from '../../application/gemerkte-auftragsnummer.port';
import { Auftragsnummer } from '../../domain/verkauf';

const SCHLUESSEL = 'kino.auftragsnummer';

/** Der Speicher gilt je Tab und endet mit ihm. Ist er im Browser gesperrt, wird nichts gemerkt. */
@Injectable()
export class GemerkteAuftragsnummerSessionStorageAdapter extends GemerkteAuftragsnummerPort {
  lesen(): Auftragsnummer | undefined {
    return versuche(() => sessionStorage.getItem(SCHLUESSEL)) ?? undefined;
  }

  merken(auftragsnummer: Auftragsnummer): void {
    versuche(() => sessionStorage.setItem(SCHLUESSEL, auftragsnummer));
  }

  vergessen(): void {
    versuche(() => sessionStorage.removeItem(SCHLUESSEL));
  }
}

function versuche<T>(aktion: () => T): T | undefined {
  try {
    return aktion();
  } catch {
    return undefined;
  }
}
