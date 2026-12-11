import type { Signal } from '@angular/core';
import type {
  Book,
  Character,
  TimelineChapterOption,
  TimelineEvent,
  TimelineEventRequest,
  TimelineStoryPosition,
} from '@app/core/models';

export abstract class TimelineWorkspaceService {
  abstract readonly isActive: Signal<boolean>;
  abstract readonly projectId: Signal<string | null>;
  abstract readonly events: Signal<readonly TimelineEvent[]>;
  abstract readonly characters: Signal<readonly Character[]>;
  abstract readonly books: Signal<readonly Book[]>;
  abstract readonly chapterOptions: Signal<readonly TimelineChapterOption[]>;
  abstract readonly selectedEventId: Signal<string | null>;
  abstract readonly selectedEvent: Signal<TimelineEvent | null>;
  abstract readonly isCreating: Signal<boolean>;
  abstract readonly draftPosition: Signal<TimelineStoryPosition>;
  abstract readonly isLoading: Signal<boolean>;
  abstract readonly loadError: Signal<string | null>;
  abstract readonly mutationError: Signal<string | null>;
  abstract readonly isSaving: Signal<boolean>;
  abstract readonly isDeleting: Signal<boolean>;
  abstract readonly isReordering: Signal<boolean>;

  abstract activate(projectId: string): void;
  abstract deactivate(): void;
  abstract retryLoad(): void;
  abstract startCreate(position: TimelineStoryPosition): void;
  abstract selectEvent(eventId: string): void;
  abstract closeDetails(): void;
  abstract saveEvent(request: TimelineEventRequest): void;
  abstract deleteSelectedEvent(): void;
  abstract canMoveSelected(direction: -1 | 1): boolean;
  abstract moveSelected(direction: -1 | 1): void;
  abstract characterName(characterId: string): string;
  abstract chapterName(chapterId: string): string;
}