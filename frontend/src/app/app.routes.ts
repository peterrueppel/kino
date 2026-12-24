import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'programm',
    loadChildren: () => import('./programm/programm.routes').then((m) => m.programmRoutes),
  },
  // Einstieg ist laut UX die Wochenplanung. Bis es sie gibt, führt jeder Weg zur Seite Filme.
  { path: '**', redirectTo: 'programm/filme' },
];
