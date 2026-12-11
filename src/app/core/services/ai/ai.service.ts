import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';
import { APP_ENVIRONMENT } from '@environments';
import type {
  AiChatMessage,
  AiChatRequest,
  AiChatResponse,
  AiModel,
  AiSummaryContext,
} from '@app/core/models';
import { AiService } from './ai-service';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class AiServiceImpl extends AiService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly apiUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api`;
  private readonly aiUrl = `${this.apiUrl}/ai`;
  private readonly antiforgeryUrl = `${this.apiUrl}/auth/antiforgery`;

  override getModels(): Observable<readonly AiModel[]> {
    return this.http.get<readonly AiModel[]>(`${this.aiUrl}/models`, {
      withCredentials: true,
    });
  }

  override chat(
    model: string,
    messages: readonly AiChatMessage[],
    context?: AiSummaryContext | null,
  ): Observable<AiChatResponse> {
    const request: AiChatRequest = { model, messages };
    const chatUrl = context
      ? context.kind === 'chapter'
        ? `${this.aiUrl}/projects/${context.projectId}/chapters/${context.chapterId}/chat`
        : context.kind === 'character'
          ? `${this.aiUrl}/projects/${context.projectId}/characters/${context.characterId}/chat`
          : `${this.aiUrl}/projects/${context.projectId}/timeline/chat`
      : `${this.aiUrl}/chat`;
    return this.withAntiforgeryToken((headers) =>
      this.http.post<AiChatResponse>(chatUrl, request, {
        headers,
        withCredentials: true,
      }),
    );
  }

  override summarizeChapter(
    model: string,
    projectId: string,
    chapterId: string,
  ): Observable<AiChatResponse> {
    return this.withAntiforgeryToken((headers) =>
      this.http.post<AiChatResponse>(
        `${this.aiUrl}/projects/${projectId}/chapters/${chapterId}/summary`,
        { model },
        {
          headers,
          withCredentials: true,
        },
      ),
    );
  }

  override summarizeCharacter(
    model: string,
    projectId: string,
    characterId: string,
  ): Observable<AiChatResponse> {
    return this.withAntiforgeryToken((headers) =>
      this.http.post<AiChatResponse>(
        `${this.aiUrl}/projects/${projectId}/characters/${characterId}/summary`,
        { model },
        {
          headers,
          withCredentials: true,
        },
      ),
    );
  }

  override summarizeTimeline(model: string, projectId: string): Observable<AiChatResponse> {
    return this.withAntiforgeryToken((headers) =>
      this.http.post<AiChatResponse>(
        `${this.aiUrl}/projects/${projectId}/timeline/summary`,
        { model },
        {
          headers,
          withCredentials: true,
        },
      ),
    );
  }

  private withAntiforgeryToken<T>(request: (headers: HttpHeaders) => Observable<T>): Observable<T> {
    return this.http
      .get<AntiforgeryTokenResponse>(this.antiforgeryUrl, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          request(new HttpHeaders({ 'X-CSRF-TOKEN': requestToken })),
        ),
      );
  }
}
