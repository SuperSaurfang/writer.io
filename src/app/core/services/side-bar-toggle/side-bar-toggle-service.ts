import { Signal } from "@angular/core";

export type Side = "left" | "right";
export type SideBarState = Record<Side, boolean>;
export type LeftSideBarView = "books" | "characters";

export abstract class SideBarToggleService {
  abstract toggleSideBar(side: Side): void;
  abstract setSideBarOpen(side: Side, isOpen: boolean): void;
  abstract get isSideBarOpen(): Signal<SideBarState>;
  abstract toggleLeftSideBarView(view: LeftSideBarView): void;
  abstract get activeLeftSideBarView(): Signal<LeftSideBarView>;
}