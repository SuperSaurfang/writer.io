import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import type { AiChatMessage, AiModel } from '@app/core/models';
import { provideAiService } from './index';
import { AiService } from './ai-service';

describe('AiServiceImpl', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: 'https://api.example.test/' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideAiService(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads operator-enabled models with session credentials', () => {
    const service = TestBed.inject(AiService);
    const http = TestBed.inject(HttpTestingController);
    const models: readonly AiModel[] = [
      { id: 'llama3.1:latest', provider: 'ollama', displayName: 'llama3.1:latest' },
    ];
    let response: readonly AiModel[] | undefined;

    service.getModels().subscribe((value) => (response = value));

    const request = http.expectOne('https://api.example.test/api/ai/models');
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush(models);

    expect(response).toEqual(models);
  });

  it('sends chat messages with an antiforgery token and session credentials', () => {
    const service = TestBed.inject(AiService);
    const http = TestBed.inject(HttpTestingController);
    const messages: readonly AiChatMessage[] = [
      { role: 'user', content: 'Help me develop this story.' },
    ];

    service.chat('llama3.1:latest', messages).subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    expect(antiforgeryRequest.request.withCredentials).toBe(true);
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const chatRequest = http.expectOne('https://api.example.test/api/ai/chat');
    expect(chatRequest.request.method).toBe('POST');
    expect(chatRequest.request.withCredentials).toBe(true);
    expect(chatRequest.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    expect(chatRequest.request.body).toEqual({
      model: 'llama3.1:latest',
      messages,
    });
    chatRequest.flush({
      model: 'llama3.1:latest',
      message: 'A new beginning.',
    });
  });

  it('sends timeline chat with only the project ID and conversation', () => {
    const service = TestBed.inject(AiService);
    const http = TestBed.inject(HttpTestingController);
    const messages: readonly AiChatMessage[] = [
      { role: 'user', content: 'Was geschieht während der Haupthandlung?' },
    ];

    service
      .chat('llama3.1:latest', messages, {
        kind: 'timeline',
        projectId: 'project-id',
        title: 'Projekt-Timeline',
      })
      .subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const chatRequest = http.expectOne(
      'https://api.example.test/api/ai/projects/project-id/timeline/chat',
    );
    expect(chatRequest.request.method).toBe('POST');
    expect(chatRequest.request.withCredentials).toBe(true);
    expect(chatRequest.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    expect(chatRequest.request.body).toEqual({
      model: 'llama3.1:latest',
      messages,
    });
    chatRequest.flush({
      model: 'llama3.1:latest',
      message: 'Die Timeline beschreibt mehrere Ereignisse.',
    });
  });

  it('sends character chat with only project and character IDs plus conversation', () => {
    const service = TestBed.inject(AiService);
    const http = TestBed.inject(HttpTestingController);
    const messages: readonly AiChatMessage[] = [
      { role: 'user', content: 'Was motiviert Mara?' },
    ];

    service
      .chat('llama3.1:latest', messages, {
        kind: 'character',
        projectId: 'project-id',
        characterId: 'character-id',
        title: 'Mara',
      })
      .subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const chatRequest = http.expectOne(
      'https://api.example.test/api/ai/projects/project-id/characters/character-id/chat',
    );
    expect(chatRequest.request.method).toBe('POST');
    expect(chatRequest.request.body).toEqual({
      model: 'llama3.1:latest',
      messages,
    });
    chatRequest.flush({
      model: 'llama3.1:latest',
      message: 'Mara wird von ihren Zielen angetrieben.',
    });
  });

  it('requests a chapter summary using only project and chapter IDs', () => {
    const service = TestBed.inject(AiService);
    const http = TestBed.inject(HttpTestingController);

    service.summarizeChapter('llama3.1:latest', 'project-id', 'chapter-id').subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const summaryRequest = http.expectOne(
      'https://api.example.test/api/ai/projects/project-id/chapters/chapter-id/summary',
    );
    expect(summaryRequest.request.method).toBe('POST');
    expect(summaryRequest.request.withCredentials).toBe(true);
    expect(summaryRequest.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    expect(summaryRequest.request.body).toEqual({ model: 'llama3.1:latest' });
    summaryRequest.flush({
      model: 'llama3.1:latest',
      message: 'Eine ausführliche Zusammenfassung.',
    });
  });

  it('requests a character summary using only project and character IDs', () => {
    const service = TestBed.inject(AiService);
    const http = TestBed.inject(HttpTestingController);

    service.summarizeCharacter('llama3.1:latest', 'project-id', 'character-id').subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const summaryRequest = http.expectOne(
      'https://api.example.test/api/ai/projects/project-id/characters/character-id/summary',
    );
    expect(summaryRequest.request.method).toBe('POST');
    expect(summaryRequest.request.withCredentials).toBe(true);
    expect(summaryRequest.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    expect(summaryRequest.request.body).toEqual({ model: 'llama3.1:latest' });
    summaryRequest.flush({
      model: 'llama3.1:latest',
      message: 'Eine ausführliche Charakterzusammenfassung.',
    });
  });

  it('requests a timeline summary using only the project ID', () => {
    const service = TestBed.inject(AiService);
    const http = TestBed.inject(HttpTestingController);

    service.summarizeTimeline('llama3.1:latest', 'project-id').subscribe();

    const antiforgeryRequest = http.expectOne(
      'https://api.example.test/api/auth/antiforgery',
    );
    antiforgeryRequest.flush({ requestToken: 'test-token' });

    const summaryRequest = http.expectOne(
      'https://api.example.test/api/ai/projects/project-id/timeline/summary',
    );
    expect(summaryRequest.request.method).toBe('POST');
    expect(summaryRequest.request.withCredentials).toBe(true);
    expect(summaryRequest.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    expect(summaryRequest.request.body).toEqual({ model: 'llama3.1:latest' });
    summaryRequest.flush({
      model: 'llama3.1:latest',
      message: 'Eine ausführliche Timeline-Zusammenfassung.',
    });
  });
});
