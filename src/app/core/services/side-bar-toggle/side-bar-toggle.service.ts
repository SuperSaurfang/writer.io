import { signal, Signal } from '@angular/core';
import type { LeftSideBarView, RightSideBarView, Side, SideBarState } from '@app/core/models';
import { SideBarToggleService } from './side-bar-toggle-service';

export class SideBarToggleServiceImpl extends SideBarToggleService {
  private sideBarState = signal<SideBarState>({ left: true, right: false });
  private leftSideBarViewState = signal<LeftSideBarView>('books');
  private rightSideBarViewState = signal<RightSideBarView>('chat');

  override toggleSideBar(side: Side, view: LeftSideBarView | RightSideBarView, forceOpen?: boolean): void {
    const isOpen = this.sideBarState()[side];
    const isSameView = (side === 'left' && view === this.leftSideBarViewState()) || (side === 'right' && view === this.rightSideBarViewState());
    if (!isOpen || (isSameView && !forceOpen)) {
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

  override closeSideBar(side: Side): void {
    this.sideBarState.update((state) => ({
      ...state,
      [side]: false,
    }));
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
