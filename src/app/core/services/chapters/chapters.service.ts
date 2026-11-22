import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';

import { APP_ENVIRONMENT } from '@environments';
import { ChaptersService } from './chapters-service';
import type { Chapter, ChapterRequest, ChapterSummary } from './chapters-service';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class ChaptersServiceImpl extends ChaptersService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly apiUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api`;
  private readonly chaptersUrl = (projectId: string, bookId: string) =>
    `${this.apiUrl}/projects/${projectId}/books/${bookId}/chapters`;

  override getById(projectId: string, bookId: string, chapterId: string): Observable<Chapter> {
    return this.http.get<Chapter>(
      `${this.chaptersUrl(projectId, bookId)}/${chapterId}`,
      { withCredentials: true },
    );
  }

  override create(
    projectId: string,
    bookId: string,
    request: ChapterRequest,
  ): Observable<Chapter> {
    return this.withAntiforgeryToken((requestToken) =>
      this.http.post<Chapter>(this.chaptersUrl(projectId, bookId), request, {
        headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
        withCredentials: true,
      }),
    );
  }

  override update(
    projectId: string,
    bookId: string,
    chapterId: string,
    request: ChapterRequest,
  ): Observable<Chapter> {
    return this.withAntiforgeryToken((requestToken) =>
      this.http.put<Chapter>(
        `${this.chaptersUrl(projectId, bookId)}/${chapterId}`,
        request,
        {
          headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
          withCredentials: true,
        },
      ),
    );
  }

  override updateTitle(
    projectId: string,
    bookId: string,
    chapterId: string,
    title: string,
  ): Observable<ChapterSummary> {
    return this.withAntiforgeryToken((requestToken) =>
      this.http.patch<ChapterSummary>(
        `${this.chaptersUrl(projectId, bookId)}/${chapterId}/title`,
        { title },
        {
          headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
          withCredentials: true,
        },
      ),
    );
  }

  override delete(projectId: string, bookId: string, chapterId: string): Observable<void> {
    return this.withAntiforgeryToken((requestToken) =>
      this.http.delete<void>(`${this.chaptersUrl(projectId, bookId)}/${chapterId}`, {
        headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
        withCredentials: true,
      }),
    );
  }

  override reorder(
    projectId: string,
    bookId: string,
    chapterIds: readonly string[],
  ): Observable<void> {
    return this.withAntiforgeryToken((requestToken) =>
      this.http.put<void>(
        `${this.chaptersUrl(projectId, bookId)}/order`,
        { chapterIds },
        {
          headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
          withCredentials: true,
        },
      ),
    );
  }

  private withAntiforgeryToken<T>(request: (requestToken: string) => Observable<T>): Observable<T> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, { withCredentials: true })
      .pipe(switchMap(({ requestToken }) => request(requestToken)));
  }
}
