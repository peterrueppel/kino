import { Routes } from '@angular/router';

import { BrowserGeraetAdapter } from './adapter/geraet/browser-geraet.adapter';
import { AblaufplaeneAnsehenHttpAdapter } from './adapter/http/ablaufplaene-ansehen.http-adapter';
import { EinlassKontrollierenHttpAdapter } from './adapter/http/einlass-kontrollieren.http-adapter';
import { AblaufplaeneAnsehenPort } from './application/ablaufplaene-ansehen.port';
import { EinlassKontrollierenPort } from './application/einlass-kontrollieren.port';
import { GeraetPort } from './application/geraet.port';
import { nurFuerPersonal } from '../shared/anmeldung/zugang';

export const saalbetriebRoutes: Routes = [
  {
    path: '',
    providers: [
      { provide: AblaufplaeneAnsehenPort, useClass: AblaufplaeneAnsehenHttpAdapter },
      { provide: EinlassKontrollierenPort, useClass: EinlassKontrollierenHttpAdapter },
      { provide: GeraetPort, useClass: BrowserGeraetAdapter },
    ],
    children: [
      {
        path: 'ablaufplaene',
        canActivate: [nurFuerPersonal],
        title: 'Ablaufpläne – Kino',
        loadComponent: () =>
          import('./ui/ablaufplaene-page/ablaufplaene-page').then((m) => m.AblaufplaenePage),
      },
      {
        path: 'einlass',
        canActivate: [nurFuerPersonal],
        title: 'Einlass – Kino',
        loadComponent: () => import('./ui/einlass-page/einlass-page').then((m) => m.EinlassPage),
      },
    ],
  },
];
