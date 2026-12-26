import { TimelineEvent, TimelineEventRequest, TimelineStoryPosition } from '@app/core/models';
import { EntityListManager, ManagerDeps } from './entity-manager';
import { computed, inject, signal } from '@angular/core';
import { TimelineService } from '@app/core/services';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';

export type TimelineManager = EntityListManager<TimelineEvent, TimelineEventRequest> & {
  reorder(eventsIds: string[], position: TimelineStoryPosition): void;
};

type TimelineManagerDeps = ManagerDeps;

export function createTimeLineManager(deps: TimelineManagerDeps): TimelineManager {
  const timelineService = inject(TimelineService);
  const { currentProject } = deps;

  const timelineRessource = rxResource({
    params: () => currentProject()?.id,
    stream: ({ params: projectId }) => (projectId ? timelineService.getAll(projectId) : of([])),
  });

  const selectedTimelineEventId = signal<string | null>(null);

  return {
    list: computed(() => timelineRessource.value() ?? []),
    isLoading: timelineRessource.isLoading,
    current: computed(() => {
      const timelineEvents = timelineRessource.value() ?? [];
      return (
        timelineEvents.find((t) => t.id === selectedTimelineEventId()) ?? timelineEvents[0] ?? null
      );
    }),

    select: (eventId) => {
      selectedTimelineEventId.set(eventId);
    },

    create: (request: TimelineEventRequest) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      timelineService.create(projectId, request).subscribe((newTimelineEvent) => {
        timelineRessource.update((list) => [...(list ?? []), newTimelineEvent]);
      });
    },

    update: (eventId: string, request: TimelineEventRequest) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      timelineService.update(projectId, eventId, request).subscribe((updated) => {
        timelineRessource.update((list) =>
          (list ?? []).map((t) => (t.id === eventId ? updated : t)),
        );
      });
    },

    delete: (eventId: string) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      timelineService.delete(projectId, eventId).subscribe(() => {
        timelineRessource.update((list) => (list ?? []).filter((t) => t.id !== eventId));
      });
    },

    reorder: (eventIds: string[], position: TimelineStoryPosition) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      timelineRessource.update((timeLineEvents) => {
        const events = timeLineEvents ?? [];
        const orderMap = new Map(eventIds.map((id, index) => [id, index]));

        const reorderedSubset = eventIds
          .map((id) => events.find((e) => e.id === id))
          .filter((e): e is TimelineEvent => e !== undefined);

        let subsetIndex = 0;
        return events.map((event) =>
          orderMap.has(event.id) ? reorderedSubset[subsetIndex++] : event,
        );
      });

      timelineService.reorder(projectId, position, eventIds).subscribe(() => {});
    },
  };
}
