import { Signal } from "@angular/core";
import type { LeftSideBarView, Side, SideBarState } from '@app/core/models';

export abstract class SideBarToggleService {
  abstract toggleSideBar(side: Side): void;
  abstract setSideBarOpen(side: Side, isOpen: boolean): void;
  abstract get isSideBarOpen(): Signal<SideBarState>;
  abstract toggleLeftSideBarView(view: LeftSideBarView): void;
  abstract get activeLeftSideBarView(): Signal<LeftSideBarView>;
  abstract isLeftSideBarViewActive(view: LeftSideBarView): Signal<boolean>;
}