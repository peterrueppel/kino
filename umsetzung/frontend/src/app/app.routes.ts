import { Routes } from '@angular/router';

import { nurOhneAnmeldung } from './shared/anmeldung/zugang';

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
  {
    path: 'anmelden',
    title: 'Anmelden – Kino',
    canActivate: [nurOhneAnmeldung],
    loadComponent: () =>
      import('./anmeldung/ui/anmelden-page/anmelden-page').then((m) => m.AnmeldenPage),
  },
  {
    path: 'kein-zugang',
    title: 'Kein Zugang – Kino',
    loadComponent: () =>
      import('./anmeldung/ui/kein-zugang-page/kein-zugang-page').then((m) => m.KeinZugangPage),
  },
  // Einstieg der Kinobesucher. Das Personal beginnt unter /anmelden.
  { path: '**', redirectTo: 'programm/wochenplan' },
];
