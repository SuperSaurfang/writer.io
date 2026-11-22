import { Signal } from "@angular/core";

export type Side = "left" | "right";
export type SideBarState = Record<Side, boolean>;

export abstract class SideBarToggleService {
  abstract toggleSideBar(side: Side): void;
  abstract get isSideBarOpen(): Signal<SideBarState>;
}