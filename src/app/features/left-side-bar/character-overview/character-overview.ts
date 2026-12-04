import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIcon } from '@angular/material/icon';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

@Component({
  selector: 'app-character-overview',
  imports: [MatIcon],
  templateUrl: './character-overview.html',
  styleUrl: './character-overview.scss',
})
export class CharacterOverview {
  private readonly router = inject(Router);

  protected readonly hasActiveProject = signal(this.getActiveProjectId() !== null);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        map(() => this.getActiveProjectId() !== null),
        startWith(this.hasActiveProject()),
        takeUntilDestroyed(),
      )
      .subscribe((hasActiveProject) => this.hasActiveProject.set(hasActiveProject));
  }

  private getActiveProjectId(): string | null {
    let activeRoute = this.router.routerState.snapshot.root;
    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }

    return activeRoute.paramMap.get('projectId');
  }
}
