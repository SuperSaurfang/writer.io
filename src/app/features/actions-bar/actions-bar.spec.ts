import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideSideBarToggleService } from '@app/core/services';
import { ActionsBar } from './actions-bar';

describe('ActionsBar', () => {
  let component: ActionsBar;
  let fixture: ComponentFixture<ActionsBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActionsBar],
      providers: [provideSideBarToggleService()],
    }).compileComponents();

    fixture = TestBed.createComponent(ActionsBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
