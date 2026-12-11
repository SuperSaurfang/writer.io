import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import {
  provideBooksService,
  provideCharactersService,
  provideSideBarToggleService,
  provideTimelineService,
  provideTimelineWorkspaceService,
} from '@app/core/services';

import { RightSideBar } from './right-side-bar';

describe('RightSideBar', () => {
  let component: RightSideBar;
  let fixture: ComponentFixture<RightSideBar>;

  beforeEach(async () => {
    const testEnvironment: AppEnvironment = { apiBaseUrl: '' };
    await TestBed.configureTestingModule({
      imports: [RightSideBar],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideBooksService(),
        provideCharactersService(),
        provideSideBarToggleService(),
        provideTimelineService(),
        provideTimelineWorkspaceService(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RightSideBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
