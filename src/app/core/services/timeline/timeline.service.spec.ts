import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import type { TimelineEvent } from '@app/core/models';
import { provideTimelineService } from './index';
import { TimelineService } from './timeline-service';

describe('TimelineServiceImpl', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: 'https://api.example.test/' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideTimelineService(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads project timeline events with session credentials', () => {
    const service = TestBed.inject(TimelineService);
    const http = TestBed.inject(HttpTestingController);
    const events: readonly TimelineEvent[] = [];

    let response: readonly TimelineEvent[] | undefined;
    service.getAll('project-id').subscribe((value) => (response = value));

    const request = http.expectOne(
      'https://api.example.test/api/projects/project-id/timeline',
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush(events);

    expect(response).toEqual(events);
  });

  it('creates an event with an antiforgery token and session credentials', () => {
    const service = TestBed.inject(TimelineService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody = {
      title: 'The coronation',
      description: null,
      storyTimeLabel: 'Harvest Moon 341',
      storyPosition: 'duringStory' as const,
      characterIds: ['character-id'],
      chapterIds: ['chapter-id'],
    };

    service.create('project-id', requestBody).subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    expect(antiforgeryRequest.request.withCredentials).toBe(true);
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const createRequest = http.expectOne(
      'https://api.example.test/api/projects/project-id/timeline/events',
    );
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.withCredentials).toBe(true);
    expect(createRequest.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    expect(createRequest.request.body).toEqual(requestBody);
    createRequest.flush({
      id: 'event-id',
      projectId: 'project-id',
      ...requestBody,
      sortOrder: 0,
      createdAt: '',
      lastEditedAt: '',
    } satisfies TimelineEvent);
  });

  it('sends section and event ids when persisting a manual order', () => {
    const service = TestBed.inject(TimelineService);
    const http = TestBed.inject(HttpTestingController);
    const eventIds = ['event-2', 'event-1'];

    service.reorder('project-id', 'beforeStory', eventIds).subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const reorderRequest = http.expectOne(
      'https://api.example.test/api/projects/project-id/timeline/events/order',
    );
    expect(reorderRequest.request.method).toBe('PUT');
    expect(reorderRequest.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    expect(reorderRequest.request.body).toEqual({
      storyPosition: 'beforeStory',
      eventIds,
    });
    reorderRequest.flush(null);
  });
});
