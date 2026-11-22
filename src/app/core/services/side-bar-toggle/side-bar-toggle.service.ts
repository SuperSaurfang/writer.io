import { signal, Signal } from "@angular/core";
import { Side, SideBarState, SideBarToggleService } from "./side-bar-toggle-service";

export class SideBarToggleServiceImpl extends SideBarToggleService {
    private sideBarState = signal<SideBarState>({ left: true, right: false });
    
    override toggleSideBar(side: Side): void {
        this.sideBarState.update((state) => ({
            ...state,
            [side]: !state[side],
        }));
    }

    override setSideBarOpen(side: Side, isOpen: boolean): void {
        this.sideBarState.update((state) =>
            state[side] === isOpen ? state : { ...state, [side]: isOpen },
        );
    }

    override get isSideBarOpen(): Signal<SideBarState> {
        return this.sideBarState;
    }

}