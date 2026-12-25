import { Routes } from '@angular/router';

import { KinokartenKaufenHttpAdapter } from './adapter/http/kinokarten-kaufen.http-adapter';
import { KinokartenKaufenPort } from './application/kinokarten-kaufen.port';

const seiten: Routes = [
  {
    path: 'vorstellung/:id',
    title: 'Kinokarten kaufen – Kino',
    loadComponent: () => import('./ui/kauf-page/kauf-page').then((m) => m.KaufPage),
  },
  {
    path: 'kinokarten',
    title: 'Kinokarten – Kino',
    loadComponent: () =>
      import('./ui/kinokarten-page/kinokarten-page').then((m) => m.KinokartenPage),
  },
];

/** Die Kasse nutzt dieselben Seiten wie Kinobesucher zu Hause. */
export const kartenverkaufRoutes: Routes = [
  {
    path: '',
    providers: [{ provide: KinokartenKaufenPort, useClass: KinokartenKaufenHttpAdapter }],
    children: [
      { path: 'kasse', data: { vertriebsweg: 'KASSE' }, children: seiten },
      { path: '', data: { vertriebsweg: 'ONLINE' }, children: seiten },
    ],
  },
];
