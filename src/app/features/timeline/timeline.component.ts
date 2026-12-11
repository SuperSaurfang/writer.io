import { Component, computed, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { ActivatedRoute } from '@angular/router';
import type { ParamMap } from '@angular/router';
import { TimelineWorkspaceService } from '@app/core/services/timeline-workspace';
import type { TimelineEvent, TimelineStoryPosition } from '@app/core/models';
import { distinctUntilChanged, map } from 'rxjs';

interface TimelineSection {
  position: TimelineStoryPosition;
  title: string;
  emptyText: string;
  events: readonly TimelineEvent[];
}

const STORY_SECTIONS: readonly Omit<TimelineSection, 'events'>[] = [
  {
    position: 'beforeStory',
    title: 'Vor der Story',
    emptyText: 'Noch keine Vorgeschichte angelegt.',
  },
  {
    position: 'duringStory',
    title: 'In der Story',
    emptyText: 'Noch keine Ereignisse angelegt.',
  },
  {
    position: 'afterStory',
    title: 'Nach der Story',
    emptyText: 'Noch keine Ereignisse für danach angelegt.',
  },
];

@Component({
  selector: 'app-timeline',
  imports: [MatButton, MatIcon, MatProgressBar],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
})
export class TimelineComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly workspace = inject(TimelineWorkspaceService);
  protected readonly sections = computed(() => {
    const events = this.workspace.events();
    return STORY_SECTIONS.map((section) => {
      const sectionEvents = events
        .filter((event) => event.storyPosition === section.position)
        .sort(
          (left, right) =>
            left.sortOrder - right.sortOrder || left.id.localeCompare(right.id),
        );
      return {
        ...section,
        events: sectionEvents,
        minWidth: `${Math.max(20, sectionEvents.length * 15 + 2)}rem`,
      };
    });
  });

  constructor() {
    this.route.paramMap
      .pipe(
        map((params: ParamMap) => params.get('projectId')),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((projectId) => {
        if (projectId) {
          this.workspace.activate(projectId);
        }
      });

    this.destroyRef.onDestroy(() => this.workspace.deactivate());
  }

  protected addEvent(position: TimelineStoryPosition): void {
    this.workspace.startCreate(position);
  }

  protected selectEvent(eventId: string): void {
    this.workspace.selectEvent(eventId);
  }

  protected characterSummary(event: TimelineEvent): string {
    return event.characterIds
      .map((characterId) => this.workspace.characterName(characterId))
      .filter(Boolean)
      .slice(0, 2)
      .join(', ');
  }

  protected chapterCount(event: TimelineEvent): string | null {
    return event.chapterIds.length > 0
      ? `${event.chapterIds.length} ${event.chapterIds.length === 1 ? 'Kapitel' : 'Kapitel'}`
      : null;
  }
}
