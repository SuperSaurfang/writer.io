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

  readonly searchActive = computed(
    () => this.sideBarToggleService.isLeftSideBarViewActive('search')
  );

  readonly bookOverviewActive = computed(
    () => this.sideBarToggleService.isLeftSideBarViewActive('books')
  );

  readonly characterOverviewActive = computed(
    () => this.sideBarToggleService.isLeftSideBarViewActive('characters')
  );

  toggleLeftSideBarView(view: LeftSideBarView) {
    this.sideBarToggleService.toggleLeftSideBarView(view);
  }

  toggleAutoAwesome() {
    this.sideBarToggleService.toggleSideBar('right');
  }
}
