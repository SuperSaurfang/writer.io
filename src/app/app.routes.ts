import { Routes } from '@angular/router';
import { MainComponent } from '@app/features/main';

export const routes: Routes = [
  {
    path: '',
    component: MainComponent,
    children: [
      {
        path: '',
        redirectTo: 'write',
        pathMatch: 'full',
      },
      {
        path: 'write',
        loadComponent: () => import('@app/features/story-editor').then((module) => module.StoryEditor),
      },
    ],
  },
  { path: '**', redirectTo: 'write' },
];
