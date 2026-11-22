import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { ChaptersService } from './chapters-service';
import { provideChaptersService } from './index';

describe('ChaptersServiceImpl', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: 'https://api.example.test/' };
  const chaptersUrl = 'https://api.example.test/api/projects/project-id/books/book-id/chapters';
  const antiforgeryUrl = 'https://api.example.test/api/auth/antiforgery';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideChaptersService(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads a chapter with the session cookie', () => {
    const service = TestBed.inject(ChaptersService);
    const http = TestBed.inject(HttpTestingController);

    service.getById('project-id', 'book-id', 'chapter-id').subscribe();

    const request = http.expectOne(`${chaptersUrl}/chapter-id`);
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'chapter-id',
      bookId: 'book-id',
      title: 'The Arrival',
      markdownContent: '# A Different Heading\n\nChapter text.',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
  });

  it('creates a chapter with an antiforgery token', () => {
    const service = TestBed.inject(ChaptersService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody = {
      title: 'The Arrival',
      markdownContent: '',
    };

    service.create('project-id', 'book-id', requestBody).subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(chaptersUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'chapter-id',
      bookId: 'book-id',
      ...requestBody,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
  });

  it("updates a chapter's metadata and Markdown with an antiforgery token", () => {
    const service = TestBed.inject(ChaptersService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody = {
      title: 'The Arrival',
      markdownContent: '# A Different Heading\n\nSaved chapter text.',
    };

    service.update('project-id', 'book-id', 'chapter-id', requestBody).subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${chaptersUrl}/chapter-id`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'chapter-id',
      bookId: 'book-id',
      ...requestBody,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-02T10:00:00Z',
    });
  });

  it('updates only the chapter title with an antiforgery token', () => {
    const service = TestBed.inject(ChaptersService);
    const http = TestBed.inject(HttpTestingController);

    service.updateTitle('project-id', 'book-id', 'chapter-id', 'The Arrival - Revised').subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${chaptersUrl}/chapter-id/title`);
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ title: 'The Arrival - Revised' });
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'chapter-id',
      bookId: 'book-id',
      title: 'The Arrival - Revised',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-02T10:00:00Z',
    });
  });

  it('deletes a chapter with an antiforgery token', () => {
    const service = TestBed.inject(ChaptersService);
    const http = TestBed.inject(HttpTestingController);

    service.delete('project-id', 'book-id', 'chapter-id').subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${chaptersUrl}/chapter-id`);
    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('persists chapter order with an antiforgery token', () => {
    const service = TestBed.inject(ChaptersService);
    const http = TestBed.inject(HttpTestingController);
    const chapterIds = ['chapter-two', 'chapter-one'];

    service.reorder('project-id', 'book-id', chapterIds).subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${chaptersUrl}/order`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ chapterIds });
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
