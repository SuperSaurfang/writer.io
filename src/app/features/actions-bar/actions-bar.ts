import { Component, computed, inject } from '@angular/core';
import { MatActionList, MatListItem } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { SideBarToggleService } from '@app/core/services';

@Component({
  selector: 'app-actions-bar',
  imports: [MatIcon, MatActionList, MatListItem],
  templateUrl: './actions-bar.html',
  styleUrl: './actions-bar.scss',
})
export class ActionsBar {
  private readonly sideBarToggleService = inject(SideBarToggleService);

  readonly bookOverviewOpen = computed(() => this.sideBarToggleService.isSideBarOpen().left);

  toggleBookOverview() {
    this.sideBarToggleService.toggleSideBar('left');
  }

  toggleAutoAwesome() {
    this.sideBarToggleService.toggleSideBar('right');
  }
}
