import { Component, computed, inject, OnInit } from '@angular/core';
import {
  MatDrawer,
  MatDrawerContainer,
  MatDrawerContent,
  MatSidenav,
  MatSidenavContainer,
  MatSidenavContent,
} from '@angular/material/sidenav';
import { AuthService, ProjectManagerService, SideBarToggleService } from '@app/core/services';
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
export class MainComponent implements OnInit {
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private readonly auth = inject(AuthService);
  private readonly projectManager = inject(ProjectManagerService);

  readonly leftSideBarOpen = computed(() => this.sideBarToggleService.isSideBarOpen().left);
  readonly rightSideBarOpen = computed(() => this.sideBarToggleService.isSideBarOpen().right);

  ngOnInit(): void {
    const currentUser = this.auth.currentUser();
    if(!currentUser) {
      console.log("No user found");
    }

    this.projectManager.loadProject(currentUser?.lastOpenedProjectId ?? '')
  }
}
