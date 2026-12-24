import { Routes } from '@angular/router';

import { WochenplanErstellenHttpAdapter } from './adapter/http/wochenplan-erstellen.http-adapter';
import { WochenplanErstellenPort } from './application/wochenplan-erstellen.port';

export const programmRoutes: Routes = [
  {
    path: '',
    providers: [{ provide: WochenplanErstellenPort, useClass: WochenplanErstellenHttpAdapter }],
    children: [
      {
        path: 'filme',
        title: 'Filme – Kino',
        loadComponent: () => import('./ui/filme-page/filme-page').then((m) => m.FilmePage),
      },
    ],
  },
];
