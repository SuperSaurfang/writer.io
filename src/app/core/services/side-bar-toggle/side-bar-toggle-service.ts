import { Signal } from "@angular/core";
import type { LeftSideBarView, Side, SideBarState, RightSideBarView } from '@app/core/models';

export abstract class SideBarToggleService {
  abstract toggleSideBar(side: Side, view: LeftSideBarView | RightSideBarView): void;
  abstract setSideBarOpen(side: Side, isOpen: boolean): void;
  abstract get isSideBarOpen(): Signal<SideBarState>;
  abstract get activeLeftSideBarView(): Signal<LeftSideBarView>;
  abstract get activeRightSideBarView(): Signal<RightSideBarView>;
}