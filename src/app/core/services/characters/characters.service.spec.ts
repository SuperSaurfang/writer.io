import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { CharactersService } from './characters-service';
import type {
  Character,
  CreateCharacterRequest,
  UpdateCharacterRequest,
} from './characters-service';
import { provideCharactersService } from './index';

describe('CharactersServiceImpl', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: 'https://api.example.test/' };
  const charactersUrl = 'https://api.example.test/api/projects/project-id/characters';
  const antiforgeryUrl = 'https://api.example.test/api/auth/antiforgery';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideCharactersService(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads characters for a project using the session cookie', () => {
    const service = TestBed.inject(CharactersService);
    const http = TestBed.inject(HttpTestingController);
    const characters: readonly Character[] = [
      {
        id: 'character-id',
        projectId: 'project-id',
        firstName: 'Evelyn',
        lastName: 'Voss',
        nickname: null,
        age: null,
        gender: null,
        appearance: null,
        role: null,
        summary: null,
        motivation: null,
        goals: null,
        dreams: null,
        biography: null,
        customFields: { fields: [] },
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
      },
    ];

    let response: readonly Character[] | undefined;
    service.getAll('project-id').subscribe((value) => (response = value));

    const request = http.expectOne(charactersUrl);
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush(characters);
    expect(response).toEqual(characters);
  });

  it('loads one character from a project using the session cookie', () => {
    const service = TestBed.inject(CharactersService);
    const http = TestBed.inject(HttpTestingController);
    const character = {
      id: 'character-id',
      projectId: 'project-id',
      firstName: 'Evelyn',
      lastName: 'Voss',
      nickname: null,
      age: null,
      gender: null,
      appearance: null,
      role: null,
      summary: null,
      motivation: null,
      goals: null,
      dreams: null,
      biography: null,
      customFields: { fields: [] },
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    } satisfies Character;

    let response: Character | undefined;
    service.getById('project-id', 'character-id').subscribe((value) => (response = value));

    const request = http.expectOne(`${charactersUrl}/character-id`);
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush(character);
    expect(response).toEqual(character);
  });

  it('creates a character with an antiforgery token and the session cookie', () => {
    const service = TestBed.inject(CharactersService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody: CreateCharacterRequest = {
      firstName: 'Evelyn',
      lastName: 'Voss',
      nickname: null,
      age: null,
      gender: null,
      appearance: null,
      role: 'Inventor',
      summary: null,
      motivation: null,
      goals: null,
      dreams: null,
      biography: null,
      customFields: { fields: [] },
    };

    service.create('project-id', requestBody).subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(charactersUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'character-id',
      projectId: 'project-id',
      ...requestBody,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
  });

  it('deletes a character with an antiforgery token and the session cookie', () => {
    const service = TestBed.inject(CharactersService);
    const http = TestBed.inject(HttpTestingController);

    service.delete('project-id', 'character-id').subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${charactersUrl}/character-id`);
    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('updates a character with an antiforgery token and the session cookie', () => {
    const service = TestBed.inject(CharactersService);
    const http = TestBed.inject(HttpTestingController);
    const requestBody: UpdateCharacterRequest = {
      firstName: 'Evelyn',
      lastName: 'Voss',
      nickname: 'Clockwork',
      age: 34,
      gender: 'Woman',
      appearance: 'Tall, with copper hair',
      role: 'Inventor',
      summary: 'A meticulous inventor.',
      motivation: 'Protect her family',
      goals: 'Repair the automaton',
      dreams: 'Build a safe city',
      biography: 'Born in the northern quarter.',
      customFields: { fields: [] },
    };

    service.update('project-id', 'character-id', requestBody).subscribe();

    http.expectOne(antiforgeryUrl).flush({ requestToken: 'request-token' });
    const request = http.expectOne(`${charactersUrl}/character-id`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'character-id',
      projectId: 'project-id',
      ...requestBody,
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-02T10:00:00Z',
    });
  });
});
