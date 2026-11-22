import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import type { Project } from './projects-service';
import { ProjectsService } from './projects-service';
import { provideProjectsService } from './index';

describe('ProjectsServiceImpl', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: 'https://api.example.test/' };
  const projectsUrl = 'https://api.example.test/api/projects';
  const antiforgeryUrl = 'https://api.example.test/api/auth/antiforgery';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideProjectsService(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads projects using the configured API URL and session cookie', () => {
    const service = TestBed.inject(ProjectsService);
    const http = TestBed.inject(HttpTestingController);
    const projects = [
      {
        id: 'project-id',
        name: 'My project',
        description: null,
        genre: null,
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
      },
    ];

    let response: readonly Project[] | undefined;
    service.getAll().subscribe((value) => (response = value));

    const request = http.expectOne(projectsUrl);
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush(projects);

    expect(response).toEqual(projects);
  });

  it('loads a project by ID', () => {
    const service = TestBed.inject(ProjectsService);
    const http = TestBed.inject(HttpTestingController);

    service.getById('project-id').subscribe();

    const request = http.expectOne(`${projectsUrl}/project-id`);
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'project-id',
      name: 'My project',
      description: null,
      genre: null,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
  });

  it('marks a project as last opened with an antiforgery token', () => {
    const service = TestBed.inject(ProjectsService);
    const http = TestBed.inject(HttpTestingController);

    service.markAsLastOpened('project-id').subscribe();

    const antiforgeryRequest = http.expectOne(antiforgeryUrl);
    antiforgeryRequest.flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${projectsUrl}/project-id/last-opened`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('creates a project with the session cookie', () => {
    const service = TestBed.inject(ProjectsService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody = {
      name: 'My project',
      description: 'A description',
      genre: 'Fantasy',
    };

    service.create(requestBody).subscribe();

    const antiforgeryRequest = http.expectOne(antiforgeryUrl);
    expect(antiforgeryRequest.request.method).toBe('GET');
    expect(antiforgeryRequest.request.withCredentials).toBe(true);
    antiforgeryRequest.flush({ requestToken: 'request-token' });

    const request = http.expectOne(projectsUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'project-id',
      ...requestBody,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
  });

  it('deletes a project with an antiforgery token and the session cookie', () => {
    const service = TestBed.inject(ProjectsService);
    const http = TestBed.inject(HttpTestingController);

    service.deleteProject('project-id').subscribe();

    const antiforgeryRequest = http.expectOne(antiforgeryUrl);
    antiforgeryRequest.flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${projectsUrl}/project-id`);
    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
