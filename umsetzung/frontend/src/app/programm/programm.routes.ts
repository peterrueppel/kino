import { Routes } from '@angular/router';

import { WochenplanAnsehenHttpAdapter } from './adapter/http/wochenplan-ansehen.http-adapter';
import { WochenplanErstellenHttpAdapter } from './adapter/http/wochenplan-erstellen.http-adapter';
import { VorstellungsauslastungHttpAdapter } from './adapter/kartenverkauf/vorstellungsauslastung.http-adapter';
import { VorstellungsauslastungPort } from './application/vorstellungsauslastung.port';
import { WochenplanAnsehenPort } from './application/wochenplan-ansehen.port';
import { WochenplanErstellenPort } from './application/wochenplan-erstellen.port';
import { nurFuerPersonal } from '../shared/anmeldung/zugang';

export const programmRoutes: Routes = [
  {
    path: '',
    providers: [
      { provide: WochenplanErstellenPort, useClass: WochenplanErstellenHttpAdapter },
      { provide: WochenplanAnsehenPort, useClass: WochenplanAnsehenHttpAdapter },
      { provide: VorstellungsauslastungPort, useClass: VorstellungsauslastungHttpAdapter },
    ],
    children: [
      {
        path: 'wochenplanung',
        canActivate: [nurFuerPersonal],
        title: 'Wochenplanung – Kino',
        loadComponent: () =>
          import('./ui/wochenplanung-page/wochenplanung-page').then((m) => m.WochenplanungPage),
      },
      {
        path: 'filme',
        canActivate: [nurFuerPersonal],
        title: 'Filme – Kino',
        loadComponent: () => import('./ui/filme-page/filme-page').then((m) => m.FilmePage),
      },
      {
        path: 'wochenplan',
        title: 'Wochenplan – Kino',
        loadComponent: () =>
          import('./ui/wochenplan-page/wochenplan-page').then((m) => m.WochenplanPage),
      },
    ],
  },
];
