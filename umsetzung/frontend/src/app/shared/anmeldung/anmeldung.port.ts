import { Rolle } from './personalseiten';

export interface Anmeldung {
  /** Fehlt, wenn niemand angemeldet ist. */
  readonly benutzername?: string;
  readonly rollen: readonly Rolle[];
}

export abstract class AnmeldungPort {
  abstract anzeigen(): Promise<Anmeldung>;
  abstract anmelden(benutzername: string, passwort: string): Promise<void>;
  abstract abmelden(): Promise<void>;
}
