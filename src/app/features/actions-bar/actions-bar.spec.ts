import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionsBar } from './actions-bar';

describe('ActionsBar', () => {
  let component: ActionsBar;
  let fixture: ComponentFixture<ActionsBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActionsBar],
    }).compileComponents();

    fixture = TestBed.createComponent(ActionsBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
