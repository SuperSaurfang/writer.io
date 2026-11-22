import { Component, computed, inject } from '@angular/core';
import {
  MatDrawer,
  MatDrawerContainer,
  MatDrawerContent,
  MatSidenav,
  MatSidenavContainer,
  MatSidenavContent,
} from '@angular/material/sidenav';
import { SideBarToggleService } from '@app/core/services';
import { ActionsBar } from '@app/features/actions-bar';
import { LeftSideBar } from '@app/features/left-side-bar';
import { MainSection } from '@app/features/main-section';
import { RightSideBar } from '@app/features/right-side-bar';
import { ResizeDirective } from '@app/shared';

@Component({
  selector: 'app-main',
  imports: [
    ActionsBar,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
    MatDrawer,
    MatDrawerContainer,
    MatDrawerContent,
    LeftSideBar,
    MainSection,
    RightSideBar,
    ResizeDirective,
  ],
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent {
  private readonly sideBarToggleService = inject(SideBarToggleService);

  readonly leftSideBarOpen = computed(() => this.sideBarToggleService.isSideBarOpen().left);
  readonly rightSideBarOpen = computed(() => this.sideBarToggleService.isSideBarOpen().right);
}
