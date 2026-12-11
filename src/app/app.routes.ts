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
        path: 'write/:projectId/books/:bookId/chapters/:chapterId',
        loadComponent: () =>
          import('@app/features/story-editor').then((module) => module.StoryEditor),
      },
      {
        path: 'write/:projectId',
        loadComponent: () =>
          import('@app/features/story-editor').then((module) => module.StoryEditor),
      },
      {
        path: 'write',
        loadComponent: () =>
          import('@app/features/story-editor').then((module) => module.StoryEditor),
      },
      {
        path: 'character/:projectId/:characterId',
        loadComponent: () =>
          import('@app/features/character-detail').then((module) => module.CharacterDetail),
      },
      {
        path: 'timeline/:projectId',
        loadComponent: () =>
          import('@app/features/timeline').then((module) => module.TimelineComponent),
      },
      {
        path: 'projects',
        loadComponent: () => import('@app/features/projects').then((module) => module.Projects),
      },
    ],
  },
  {
    path: '',
    canActivate: [guestGuard],
    loadComponent: () => import('@app/features/login').then((module) => module.Login),
  },
  { path: '**', redirectTo: '' },
];
