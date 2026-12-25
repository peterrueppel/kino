export type Altersfreigabe = 'FSK0' | 'FSK6' | 'FSK12' | 'FSK16' | 'FSK18';

/** FSK16 wird zu „FSK 16“. */
export function formatiereAltersfreigabe(altersfreigabe: Altersfreigabe): string {
  return altersfreigabe.replace('FSK', 'FSK ');
}
