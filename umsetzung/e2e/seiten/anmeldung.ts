import { expect, type APIRequestContext, type Page } from '@playwright/test';

/** Benutzer aus application-e2e.yaml. „alle“ hat jede Rolle und stellt nur Ausgangslagen her. */
export type Benutzer = 'kinomanager' | 'kinoadmin' | 'kasse' | 'einlass' | 'alle';
export const PASSWORT = 'kino-test';

/** Token gegen untergeschobene Anfragen, das jeder POST im Header mitschickt. */
export async function token(request: APIRequestContext): Promise<Record<string, string>> {
  const { cookies } = await request.storageState();
  const wert = cookies.find((cookie) => cookie.name === 'XSRF-TOKEN')?.value;
  return wert ? { 'X-XSRF-TOKEN': wert } : {};
}

/** Meldet über die API an, ohne die Anmeldeseite. */
export async function anmelden(
  request: APIRequestContext,
  benutzername: Benutzer,
  backend = '',
): Promise<void> {
  await request.get(`${backend}/api/anmeldung`);
  const antwort = await request.post(`${backend}/api/anmeldung`, {
    form: { benutzername, passwort: PASSWORT },
    headers: await token(request),
  });
  expect(antwort.status(), `Anmeldung als ${benutzername}`).toBe(204);
}

/** Öffnet eine Seite des Personals mit der Rolle, zu der sie gehört. */
export async function oeffneAls(page: Page, benutzer: Benutzer, adresse: string): Promise<void> {
  await anmelden(page.request, benutzer);
  await page.goto(adresse);
}
