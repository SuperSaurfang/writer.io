import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import type { ProjectSearchResult } from '@app/core/models';
import { ProjectSearchService } from './project-search-service';
import { provideProjectSearchService } from './index';

describe('ProjectSearchServiceImpl', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: 'https://api.example.test/' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideProjectSearchService(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('searches a project with its session cookie and encoded query', () => {
    const service = TestBed.inject(ProjectSearchService);
    const http = TestBed.inject(HttpTestingController);
    const results: readonly ProjectSearchResult[] = [
      {
        type: 'chapter',
        id: 'chapter-id',
        title: 'The Arrival',
        bookId: 'book-id',
        bookTitle: 'The Clockwork Garden',
        context: 'Inhalt: A quiet arrival.',
      },
    ];

    let response: readonly ProjectSearchResult[] | undefined;
    service.search('project-id', 'quiet arrival').subscribe((value) => (response = value));

    const request = http.expectOne(
      'https://api.example.test/api/projects/project-id/search?query=quiet%20arrival',
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush(results);

    expect(response).toEqual(results);
  });
});
