import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'programm',
    loadChildren: () => import('./programm/programm.routes').then((m) => m.programmRoutes),
  },
  {
    path: 'saalverwaltung',
    loadChildren: () =>
      import('./saalverwaltung/saalverwaltung.routes').then((m) => m.saalverwaltungRoutes),
  },
  {
    path: 'kartenverkauf',
    loadChildren: () =>
      import('./kartenverkauf/kartenverkauf.routes').then((m) => m.kartenverkaufRoutes),
  },
  {
    path: 'saalbetrieb',
    loadChildren: () => import('./saalbetrieb/saalbetrieb.routes').then((m) => m.saalbetriebRoutes),
  },
  {
    path: 'abrechnung',
    loadChildren: () => import('./abrechnung/abrechnung.routes').then((m) => m.abrechnungRoutes),
  },
  { path: '**', redirectTo: 'programm/wochenplanung' },
];
