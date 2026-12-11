import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import {
  provideAiAssistantWorkspaceService,
  provideAiService,
  provideBooksService,
  provideCharactersService,
  provideSideBarToggleService,
  provideTimelineService,
  provideTimelineWorkspaceService,
} from '@app/core/services';
import { AiAssistantWorkspaceService } from '@app/core/services/ai-assistant-workspace';
import { TimelineWorkspaceService } from '@app/core/services/timeline-workspace';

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
        provideAiAssistantWorkspaceService(),
        provideAiService(),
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

  it('publishes the active project timeline as the summary context', () => {
    const aiWorkspace = TestBed.inject(AiAssistantWorkspaceService);
    const timelineWorkspace = TestBed.inject(TimelineWorkspaceService);

    timelineWorkspace.activate('project-id');
    fixture.detectChanges();

    expect(aiWorkspace.summaryContext()).toEqual({
      kind: 'timeline',
      projectId: 'project-id',
      title: 'Projekt-Timeline',
    });

    timelineWorkspace.deactivate();
    fixture.detectChanges();
    expect(aiWorkspace.summaryContext()).toBeNull();
  });
});
