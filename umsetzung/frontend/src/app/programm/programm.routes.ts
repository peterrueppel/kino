import { Routes } from '@angular/router';

import { WochenplanAnsehenHttpAdapter } from './adapter/http/wochenplan-ansehen.http-adapter';
import { WochenplanErstellenHttpAdapter } from './adapter/http/wochenplan-erstellen.http-adapter';
import { WochenplanAnsehenPort } from './application/wochenplan-ansehen.port';
import { WochenplanErstellenPort } from './application/wochenplan-erstellen.port';

const wochenplanPage = () =>
  import('./ui/wochenplan-page/wochenplan-page').then((m) => m.WochenplanPage);

export const programmRoutes: Routes = [
  {
    path: '',
    providers: [
      { provide: WochenplanErstellenPort, useClass: WochenplanErstellenHttpAdapter },
      { provide: WochenplanAnsehenPort, useClass: WochenplanAnsehenHttpAdapter },
    ],
    children: [
      {
        path: 'wochenplanung',
        title: 'Wochenplanung – Kino',
        loadComponent: () =>
          import('./ui/wochenplanung-page/wochenplanung-page').then((m) => m.WochenplanungPage),
      },
      {
        path: 'filme',
        title: 'Filme – Kino',
        loadComponent: () => import('./ui/filme-page/filme-page').then((m) => m.FilmePage),
      },
      { path: 'wochenplan', title: 'Wochenplan – Kino', loadComponent: wochenplanPage },
      // Die Kasse wählt die Vorstellung aus demselben Wochenplan wie Kinobesucher.
      {
        path: 'kasse',
        title: 'Kasse – Kino',
        data: { kasse: true },
        loadComponent: wochenplanPage,
      },
    ],
  },
];
