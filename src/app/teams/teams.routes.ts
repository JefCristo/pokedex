import { Routes } from '@angular/router';

export const teamsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/team-list/team-list.component').then(m => m.TeamListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./components/team-builder/team-builder.component').then(m => m.TeamBuilderComponent),
  },
];
