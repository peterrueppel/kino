import { Routes } from '@angular/router';

import { GemerkteAuftragsnummerSessionStorageAdapter } from './adapter/browser/gemerkte-auftragsnummer.session-storage-adapter';
import { KinokartenKaufenHttpAdapter } from './adapter/http/kinokarten-kaufen.http-adapter';
import { GemerkteAuftragsnummerPort } from './application/gemerkte-auftragsnummer.port';
import { KinokartenKaufenPort } from './application/kinokarten-kaufen.port';
import { nurFuerPersonal } from '../shared/anmeldung/zugang';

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

/** Die Kasse wählt die Vorstellung in einer eigenen Übersicht, danach nutzt sie dieselben Seiten wie Kinobesucher. */
export const kartenverkaufRoutes: Routes = [
  {
    path: '',
    providers: [
      { provide: KinokartenKaufenPort, useClass: KinokartenKaufenHttpAdapter },
      {
        provide: GemerkteAuftragsnummerPort,
        useClass: GemerkteAuftragsnummerSessionStorageAdapter,
      },
    ],
    children: [
      {
        path: 'kasse',
        canActivate: [nurFuerPersonal],
        canActivateChild: [nurFuerPersonal],
        data: { vertriebsweg: 'KASSE' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            title: 'Kasse – Kino',
            loadComponent: () => import('./ui/kasse-page/kasse-page').then((m) => m.KassePage),
          },
          ...seiten,
        ],
      },
      { path: '', data: { vertriebsweg: 'ONLINE' }, children: seiten },
    ],
  },
];
