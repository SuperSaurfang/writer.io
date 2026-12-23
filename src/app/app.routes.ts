import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@app/core/guards';

export const routes: Routes = [
  {
    path: 'app',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () => import('@app/features/main').then((module) => module.MainComponent),
    children: [
      {
        path: '',
        redirectTo: 'write',
        pathMatch: 'full',
      },
      {
        path: 'write',
        loadComponent: () =>
          import('@app/features/story-editor').then((module) => module.StoryEditor),
      },
      {
        path: 'character',
        loadComponent: () =>
          import('@app/features/character-detail').then((module) => module.CharacterDetail),
      },
      {
        path: 'timeline',
        loadComponent: () =>
          import('@app/features/timeline').then((module) => module.TimelineComponent),
      },
      
    ],
  },
  {
    path: 'manage',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent:() => import('@app/features/manage').then((moudle) => moudle.ManageComponent),
    children: [
      {
        path: 'projects',
        loadComponent: () => import('@app/features/projects').then((module) => module.Projects),
      },
    ]
  },
  {
    path: '',
    canActivate: [guestGuard],
    loadComponent: () => import('@app/features/login').then((module) => module.Login),
  },
  { path: '**', redirectTo: '' },
];
