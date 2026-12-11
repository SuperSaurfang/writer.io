import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import {
  provideBooksService,
  provideAiService,
  provideCharactersService,
  provideChaptersService,
  provideProjectsService,
  provideProjectSearchService,
  provideSideBarToggleService,
  provideTimelineService,
  provideTimelineWorkspaceService,
} from '@app/core/services';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { MainComponent } from './main.component';

describe('MainComponent', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: '' };
  let component: MainComponent;
  let fixture: ComponentFixture<MainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAiService(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideBooksService(),
        provideCharactersService(),
        provideChaptersService(),
        provideProjectsService(),
        provideProjectSearchService(),
        provideSideBarToggleService(),
        provideTimelineService(),
        provideTimelineWorkspaceService(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the main section inside the app shell', () => {
    expect(fixture.nativeElement.querySelector('app-main-section')).toBeTruthy();
  });
});
