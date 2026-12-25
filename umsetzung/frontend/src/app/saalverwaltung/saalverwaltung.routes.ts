import { Routes } from '@angular/router';

import { SaeleVerwaltenHttpAdapter } from './adapter/http/saele-verwalten.http-adapter';
import { SaeleVerwaltenPort } from './application/saele-verwalten.port';
import { nurFuerPersonal } from '../shared/anmeldung/zugang';

export const saalverwaltungRoutes: Routes = [
  {
    path: 'saele',
    canActivate: [nurFuerPersonal],
    title: 'Säle – Kino',
    providers: [{ provide: SaeleVerwaltenPort, useClass: SaeleVerwaltenHttpAdapter }],
    loadComponent: () => import('./ui/saele-page/saele-page').then((m) => m.SaelePage),
  },
];
