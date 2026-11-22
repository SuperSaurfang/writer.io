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
});
