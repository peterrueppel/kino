import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import localeDe from '@angular/common/locales/de';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  MAT_FORM_FIELD_DEFAULT_OPTIONS,
  MatFormFieldDefaultOptions,
} from '@angular/material/form-field';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { AnmeldungHttpAdapter } from './shared/anmeldung/anmeldung.http-adapter';
import { AnmeldungPort } from './shared/anmeldung/anmeldung.port';
import { bemerktAbgelaufeneAnmeldung } from './shared/anmeldung/zugang';

registerLocaleData(localeDe);

/** UX: Die Beschriftung steht dauerhaft über dem Feld. */
const formularfelder: MatFormFieldDefaultOptions = {
  appearance: 'outline',
  floatLabel: 'always',
  subscriptSizing: 'dynamic',
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([bemerktAbgelaufeneAnmeldung])),
    { provide: AnmeldungPort, useClass: AnmeldungHttpAdapter },
    { provide: LOCALE_ID, useValue: 'de' },
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: formularfelder },
  ],
};
