import { SideBarToggleServiceImpl } from './side-bar-toggle.service';

describe('SideBarToggleServiceImpl', () => {
  it('toggles each sidebar independently', () => {
    const service = new SideBarToggleServiceImpl();

    expect(service.isSideBarOpen()).toEqual({ left: true, right: false });

    service.toggleSideBar('right');
    expect(service.isSideBarOpen()).toEqual({ left: true, right: true });

    service.toggleSideBar('left');
    expect(service.isSideBarOpen()).toEqual({ left: false, right: true });
  });

  it('switches the left sidebar view and toggles it when the active view is selected', () => {
    const service = new SideBarToggleServiceImpl();

    service.toggleLeftSideBarView('characters');
    expect(service.activeLeftSideBarView()).toBe('characters');
    expect(service.isSideBarOpen().left).toBe(true);

    service.toggleLeftSideBarView('characters');
    expect(service.isSideBarOpen().left).toBe(false);

    service.toggleLeftSideBarView('books');
    expect(service.activeLeftSideBarView()).toBe('books');
    expect(service.isSideBarOpen().left).toBe(true);
  });
});
