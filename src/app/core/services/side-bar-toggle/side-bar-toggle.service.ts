import { computed, signal, Signal } from '@angular/core';
import type { LeftSideBarView, RightSideBarView, Side, SideBarState } from '@app/core/models';
import { SideBarToggleService } from './side-bar-toggle-service';

export class SideBarToggleServiceImpl extends SideBarToggleService {
  
  private sideBarState = signal<SideBarState>({ left: true, right: false });
  private leftSideBarViewState = signal<LeftSideBarView>('books');
  private rightSideBarViewState = signal<RightSideBarView>('chat');

  override toggleSideBar(side: Side, view: LeftSideBarView | RightSideBarView): void {
    console.log(side, view);
    const isOpen = this.sideBarState()[side];
    const isSameView = (side === 'left' && view === this.leftSideBarViewState()) || (side === 'right' && view === this.rightSideBarViewState());
    if (!isOpen || isSameView) {
      this.sideBarState.update((state) => ({
        ...state,
        [side]: !state[side],
      }));
    }

    if (side === 'left' && view) {
      this.leftSideBarViewState.set(view as LeftSideBarView);
    }

    if (side === 'right' && view) {
      this.rightSideBarViewState.set(view as RightSideBarView);
    }
  }

  override setSideBarOpen(side: Side, isOpen: boolean): void {
    this.sideBarState.update((state) =>
      state[side] === isOpen ? state : { ...state, [side]: isOpen },
    );
  }

  override get isSideBarOpen(): Signal<SideBarState> {
    return this.sideBarState;
  }

  override get activeLeftSideBarView(): Signal<LeftSideBarView> {
    return this.leftSideBarViewState;
  }

  override get activeRightSideBarView(): Signal<RightSideBarView> {
      return this.rightSideBarViewState;
  }
}
