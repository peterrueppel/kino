import { Routes } from '@angular/router';

import { AuswertenHttpAdapter } from './adapter/http/auswerten.http-adapter';
import { WocheAbrechnenHttpAdapter } from './adapter/http/woche-abrechnen.http-adapter';
import { AuswertenPort } from './application/auswerten.port';
import { WocheAbrechnenPort } from './application/woche-abrechnen.port';
import { nurFuerPersonal } from '../shared/anmeldung/zugang';

export const abrechnungRoutes: Routes = [
  {
    path: 'auslastung',
    canActivate: [nurFuerPersonal],
    title: 'Auslastung – Kino',
    providers: [{ provide: AuswertenPort, useClass: AuswertenHttpAdapter }],
    loadComponent: () =>
      import('./ui/auslastung-page/auslastung-page').then((m) => m.AuslastungPage),
  },
  {
    path: 'wochenabrechnung',
    canActivate: [nurFuerPersonal],
    title: 'Wochenabrechnung – Kino',
    providers: [{ provide: WocheAbrechnenPort, useClass: WocheAbrechnenHttpAdapter }],
    loadComponent: () =>
      import('./ui/wochenabrechnung-page/wochenabrechnung-page').then(
        (m) => m.WochenabrechnungPage,
      ),
  },
];
