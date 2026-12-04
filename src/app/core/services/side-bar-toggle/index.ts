import { SideBarToggleService } from "./side-bar-toggle-service";
import { SideBarToggleServiceImpl } from "./side-bar-toggle.service";

export { SideBarToggleService } from "./side-bar-toggle-service";
export type { LeftSideBarView, Side, SideBarState } from "./side-bar-toggle-service";

export function provideSideBarToggleService() {
  return {
    provide: SideBarToggleService,
    useClass: SideBarToggleServiceImpl,
  };
}