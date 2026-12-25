import { Provider } from '@angular/core';

import { AnmeldungPort } from '../app/shared/anmeldung/anmeldung.port';

/** Für Seiten, bei denen es nicht um die Anmeldung geht. */
export const niemandAngemeldet: Provider = {
  provide: AnmeldungPort,
  useValue: { anzeigen: () => Promise.resolve({ rollen: [] }) },
};
