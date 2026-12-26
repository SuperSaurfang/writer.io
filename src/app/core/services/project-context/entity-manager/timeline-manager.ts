import { TimelineEvent, TimelineEventRequest, TimelineStoryPosition } from '@app/core/models';
import { createEnityListManager, EntityListManager, listResourceUpdater, ManagerDeps } from './entity-manager';
import { inject, signal } from '@angular/core';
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

  const entityManager = createEnityListManager<TimelineEvent, TimelineEventRequest>({
    currentProject: currentProject,
    currentListResource: timelineRessource,
    selectedId: selectedTimelineEventId,
    stateUpdater: listResourceUpdater(timelineRessource),
    api: {
      create: (projectId, request) => timelineService.create(projectId, request),
      update: (projectId, eventId, request) => timelineService.update(projectId, eventId, request),
      delete: (projectId, eventId) => timelineService.delete(projectId, eventId)
    }
  })

  return {
    ...entityManager,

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
  }
}
