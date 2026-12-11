import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';
import { APP_ENVIRONMENT } from '@environments';
import type {
  TimelineEvent,
  TimelineEventRequest,
  TimelineStoryPosition,
} from '@app/core/models';
import { TimelineService } from './timeline-service';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class TimelineServiceImpl extends TimelineService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly apiUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api`;
  private readonly timelineUrl = (projectId: string) =>
    `${this.apiUrl}/projects/${projectId}/timeline`;
  private readonly antiforgeryUrl = `${this.apiUrl}/auth/antiforgery`;

  override getAll(projectId: string): Observable<readonly TimelineEvent[]> {
    return this.http.get<readonly TimelineEvent[]>(this.timelineUrl(projectId), {
      withCredentials: true,
    });
  }

  override create(projectId: string, request: TimelineEventRequest): Observable<TimelineEvent> {
    return this.withAntiforgeryToken((headers) =>
      this.http.post<TimelineEvent>(`${this.timelineUrl(projectId)}/events`, request, {
        headers,
        withCredentials: true,
      }),
    );
  }

  override update(
    projectId: string,
    eventId: string,
    request: TimelineEventRequest,
  ): Observable<TimelineEvent> {
    return this.withAntiforgeryToken((headers) =>
      this.http.put<TimelineEvent>(
        `${this.timelineUrl(projectId)}/events/${eventId}`,
        request,
        { headers, withCredentials: true },
      ),
    );
  }

  override delete(projectId: string, eventId: string): Observable<void> {
    return this.withAntiforgeryToken((headers) =>
      this.http.delete<void>(`${this.timelineUrl(projectId)}/events/${eventId}`, {
        headers,
        withCredentials: true,
      }),
    );
  }

  override reorder(
    projectId: string,
    storyPosition: TimelineStoryPosition,
    eventIds: readonly string[],
  ): Observable<void> {
    return this.withAntiforgeryToken((headers) =>
      this.http.put<void>(
        `${this.timelineUrl(projectId)}/events/order`,
        { storyPosition, eventIds },
        { headers, withCredentials: true },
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
