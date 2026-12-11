import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatActionList, MatListItem } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { NavigationEnd, Router } from '@angular/router';
import { SideBarToggleService } from '@app/core/services';
import { AiAssistantWorkspaceService } from '@app/core/services/ai-assistant-workspace';
import type { LeftSideBarView } from '@app/core/models';
import { filter } from 'rxjs';

@Component({
  selector: 'app-actions-bar',
  imports: [MatIcon, MatActionList, MatListItem],
  templateUrl: './actions-bar.html',
  styleUrl: './actions-bar.scss',
})
export class ActionsBar {
  private readonly router = inject(Router);
  private readonly sideBarToggleService = inject(SideBarToggleService);
  protected readonly aiAssistantWorkspace = inject(AiAssistantWorkspaceService);
  private readonly destroyRef = inject(DestroyRef);
  readonly activeProjectId = signal(this.getActiveProjectId());
  readonly timelineActive = signal(this.router.url.startsWith('/app/timeline/'));

  readonly searchActive = computed(
    () => this.sideBarToggleService.isLeftSideBarViewActive('search')()
  );

  readonly bookOverviewActive = computed(
    () => this.sideBarToggleService.isLeftSideBarViewActive('books')()
  );

  readonly characterOverviewActive = computed(
    () => this.sideBarToggleService.isLeftSideBarViewActive('characters')()
  );

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.activeProjectId.set(this.getActiveProjectId());
        this.timelineActive.set(this.router.url.startsWith('/app/timeline/'));
      });
  }

  toggleLeftSideBarView(view: LeftSideBarView) {
    this.sideBarToggleService.toggleLeftSideBarView(view);
  }

  openTimeline(): void {
    const projectId = this.activeProjectId();
    if (!projectId) {
      return;
    }

    this.sideBarToggleService.setSideBarOpen('left', false);
    this.aiAssistantWorkspace.closePanel();
    void this.router.navigate(['/app/timeline', projectId]);
  }

  toggleAutoAwesome(): void {
    if (this.aiAssistantWorkspace.panelMode() !== null) {
      this.aiAssistantWorkspace.closePanel();
      this.sideBarToggleService.setSideBarOpen('right', false);
      return;
    }

    this.aiAssistantWorkspace.setPanelMode('chat');
    this.sideBarToggleService.setSideBarOpen('right', true);
  }

  private getActiveProjectId(): string | null {
    let activeRoute = this.router.routerState.snapshot.root;
    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }

    return activeRoute.paramMap.get('projectId');
  }
}
