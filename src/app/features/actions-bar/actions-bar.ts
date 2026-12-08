import { Component, computed, inject } from '@angular/core';
import { MatActionList, MatListItem } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { SideBarToggleService } from '@app/core/services';
import type { LeftSideBarView } from '@app/core/models';

@Component({
  selector: 'app-actions-bar',
  imports: [MatIcon, MatActionList, MatListItem],
  templateUrl: './actions-bar.html',
  styleUrl: './actions-bar.scss',
})
export class ActionsBar {
  private readonly sideBarToggleService = inject(SideBarToggleService);

  readonly bookOverviewActive = computed(
    () =>
      this.sideBarToggleService.isSideBarOpen().left &&
      this.sideBarToggleService.activeLeftSideBarView() === 'books',
  );
  readonly characterOverviewActive = computed(
    () =>
      this.sideBarToggleService.isSideBarOpen().left &&
      this.sideBarToggleService.activeLeftSideBarView() === 'characters',
  );

  toggleLeftSideBarView(view: LeftSideBarView) {
    this.sideBarToggleService.toggleLeftSideBarView(view);
  }

  toggleAutoAwesome() {
    this.sideBarToggleService.toggleSideBar('right');
  }
}
