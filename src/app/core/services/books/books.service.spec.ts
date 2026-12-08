import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import type { Book } from '@app/core/models';
import { BooksService } from './books-service';
import { provideBooksService } from './index';

describe('BooksServiceImpl', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: 'https://api.example.test/' };
  const booksUrl = 'https://api.example.test/api/projects/project-id/books';
  const antiforgeryUrl = 'https://api.example.test/api/auth/antiforgery';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideBooksService(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads the books for a project using the session cookie', () => {
    const service = TestBed.inject(BooksService);
    const http = TestBed.inject(HttpTestingController);
    const books = [
      {
        id: 'book-id',
        projectId: 'project-id',
        title: 'The Clockwork Garden',
        description: null,
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
        chapters: [],
      },
    ];

    let response: readonly Book[] | undefined;
    service.getAll('project-id').subscribe((value) => (response = value));

    const request = http.expectOne(booksUrl);
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush(books);
    expect(response).toEqual(books);
  });

  it('creates a book with an antiforgery token and the session cookie', () => {
    const service = TestBed.inject(BooksService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody = {
      title: 'The Clockwork Garden',
      description: 'The first volume.',
    };

    service.create('project-id', requestBody).subscribe();

    const antiforgeryRequest = http.expectOne(antiforgeryUrl);
    antiforgeryRequest.flush({ requestToken: 'request-token' });
    const request = http.expectOne(booksUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'book-id',
      projectId: 'project-id',
      ...requestBody,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
      chapters: [],
    });
  });

  it('updates a book with an antiforgery token and the session cookie', () => {
    const service = TestBed.inject(BooksService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody = {
      title: 'The Clockwork Garden - Revised',
      description: 'The revised first volume.',
    };

    service.update('project-id', 'book-id', requestBody).subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${booksUrl}/book-id`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'book-id',
      projectId: 'project-id',
      ...requestBody,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-02T10:00:00Z',
      chapters: [],
    });
  });

  it('deletes a book with an antiforgery token and the session cookie', () => {
    const service = TestBed.inject(BooksService);
    const http = TestBed.inject(HttpTestingController);

    service.delete('project-id', 'book-id').subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${booksUrl}/book-id`);
    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
