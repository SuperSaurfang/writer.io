import { computed, signal, Signal } from "@angular/core";
import type { LeftSideBarView, Side, SideBarState } from '@app/core/models';
import { SideBarToggleService } from "./side-bar-toggle-service";

export class SideBarToggleServiceImpl extends SideBarToggleService {
    
    private sideBarState = signal<SideBarState>({ left: true, right: false });
    private leftSideBarViewState = signal<LeftSideBarView>("books");
    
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

    override toggleLeftSideBarView(view: LeftSideBarView): void {
        if (this.leftSideBarViewState() === view) {
            this.toggleSideBar("left");
            return;
        }

        this.leftSideBarViewState.set(view);
        this.setSideBarOpen("left", true);
    }

    override get activeLeftSideBarView(): Signal<LeftSideBarView> {
        return this.leftSideBarViewState;
    }

    override isLeftSideBarViewActive(view: LeftSideBarView): Signal<boolean> {
        return computed(() => {
            return this.isSideBarOpen().left && this.leftSideBarViewState() === view;
        });
    }
}