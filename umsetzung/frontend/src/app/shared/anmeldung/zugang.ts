import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { tap } from 'rxjs';

import { AnmeldungFacade } from './anmeldung.facade';

/** Für Seiten des Personals: ohne Anmeldung zur Anmeldung und danach zurück, mit falscher Rolle ein Hinweis. */
export const nurFuerPersonal: CanActivateFn = async (_, { url }) => {
  const anmeldung = inject(AnmeldungFacade);
  const router = inject(Router);
  await anmeldung.stelleFest();
  if (!anmeldung.angemeldet()) {
    return router.createUrlTree(['/anmelden'], { queryParams: { zurueck: url } });
  }
  return (
    anmeldung.darf(url) ||
    new RedirectCommand(router.parseUrl('/kein-zugang'), { skipLocationChange: true })
  );
};

/** Wer schon angemeldet ist, braucht die Anmeldeseite nicht. */
export const nurOhneAnmeldung: CanActivateFn = async () => {
  const anmeldung = inject(AnmeldungFacade);
  const router = inject(Router);
  await anmeldung.stelleFest();
  return !anmeldung.angemeldet() || router.parseUrl(anmeldung.einstieg());
};

/** Das Backend kennt die Anmeldung nicht mehr: neu anmelden, danach geht es auf derselben Seite weiter. */
export const bemerktAbgelaufeneAnmeldung: HttpInterceptorFn = (anfrage, weiter) => {
  const anmeldung = inject(AnmeldungFacade);
  const router = inject(Router);
  return weiter(anfrage).pipe(
    tap({
      error: (fehler: unknown) => {
        if (fehler instanceof HttpErrorResponse && fehler.status === 401 && anmeldung.laufeAb()) {
          void router.navigate(['/anmelden'], { queryParams: { zurueck: router.url } });
        }
      },
    }),
  );
};
