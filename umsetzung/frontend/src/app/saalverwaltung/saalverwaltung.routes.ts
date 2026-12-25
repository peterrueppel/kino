import { Routes } from '@angular/router';

import { SaeleVerwaltenHttpAdapter } from './adapter/http/saele-verwalten.http-adapter';
import { SaeleVerwaltenPort } from './application/saele-verwalten.port';

export const saalverwaltungRoutes: Routes = [
  {
    path: 'saele',
    title: 'Säle – Kino',
    providers: [{ provide: SaeleVerwaltenPort, useClass: SaeleVerwaltenHttpAdapter }],
    loadComponent: () => import('./ui/saele-page/saele-page').then((m) => m.SaelePage),
  },
];
