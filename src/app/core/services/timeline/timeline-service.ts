import type { Observable } from 'rxjs';
import type {
  TimelineEvent,
  TimelineEventRequest,
  TimelineStoryPosition,
} from '@app/core/models';

export abstract class TimelineService {
  abstract getAll(projectId: string): Observable<readonly TimelineEvent[]>;

  abstract create(projectId: string, request: TimelineEventRequest): Observable<TimelineEvent>;

  abstract update(
    projectId: string,
    eventId: string,
    request: TimelineEventRequest,
  ): Observable<TimelineEvent>;

  abstract delete(projectId: string, eventId: string): Observable<void>;

  abstract reorder(
    projectId: string,
    storyPosition: TimelineStoryPosition,
    eventIds: readonly string[],
  ): Observable<void>;
}
