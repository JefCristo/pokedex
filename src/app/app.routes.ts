import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'pokedex',
    pathMatch: 'full',
  },
  {
    path: 'pokedex',
    loadComponent: () => import('./pokedex/pokedex.page').then(m => m.PokedexPage),
  },
  {
    path: 'teams',
    loadChildren: () => import('./teams/teams.routes').then(m => m.teamsRoutes),
  },
];
