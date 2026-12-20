import { computed, inject, Injectable, signal } from '@angular/core';
import { BooksService } from '@app/core/services/books';
import { CharactersService } from '@app/core/services/characters';
import { SideBarToggleService } from '@app/core/services/side-bar-toggle';
import { TimelineService } from '@app/core/services/timeline';
import type {
  Book,
  Character,
  TimelineChapterOption,
  TimelineEvent,
  TimelineEventRequest,
  TimelineStoryPosition,
} from '@app/core/models';
import { forkJoin, Subscription } from 'rxjs';
import { TimelineWorkspaceService } from './timeline-workspace-service';
import { AiAssistantWorkspaceService } from '../ai-assistant-workspace';

@Injectable()
export class TimelineWorkspaceServiceImpl extends TimelineWorkspaceService {
  private readonly timelineService = inject(TimelineService);
  private readonly charactersService = inject(CharactersService);
  private readonly booksService = inject(BooksService);
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private readonly aiAssistantWorkspaceService = inject(AiAssistantWorkspaceService);
  private loadSubscription: Subscription | null = null;
  private mutationSubscription = new Subscription();

  override readonly isActive = signal(false);
  override readonly projectId = signal<string | null>(null);
  override readonly events = signal<readonly TimelineEvent[]>([]);
  override readonly characters = signal<readonly Character[]>([]);
  override readonly books = signal<readonly Book[]>([]);
  override readonly chapterOptions = computed<readonly TimelineChapterOption[]>(() =>
    this.books().flatMap((book) =>
      book.chapters.map((chapter) => ({
        id: chapter.id,
        title: chapter.title,
        bookTitle: book.title,
      })),
    ),
  );
  override readonly selectedEventId = signal<string | null>(null);
  override readonly selectedEvent = computed(
    () => this.events().find((event) => event.id === this.selectedEventId()) ?? null,
  );
  override readonly isCreating = signal(false);
  override readonly draftPosition = signal<TimelineStoryPosition>('duringStory');
  override readonly isLoading = signal(false);
  override readonly loadError = signal<string | null>(null);
  override readonly mutationError = signal<string | null>(null);
  override readonly isSaving = signal(false);
  override readonly isDeleting = signal(false);
  override readonly isReordering = signal(false);

  override activate(projectId: string): void {
    if (this.isActive() && this.projectId() === projectId) {
      this.sideBarToggleService.closeSideBar('left');
      return;
    }

    this.loadSubscription?.unsubscribe();
    this.mutationSubscription.unsubscribe();
    this.mutationSubscription = new Subscription();
    this.isActive.set(true);
    this.projectId.set(projectId);
    this.events.set([]);
    this.characters.set([]);
    this.books.set([]);
    this.selectedEventId.set(null);
    this.isCreating.set(false);
    this.resetMutationState();
    this.loadError.set(null);
    this.sideBarToggleService.closeSideBar('left');
    this.sideBarToggleService.closeSideBar('right');
    this.loadProjectData(projectId);
    this.aiAssistantWorkspaceService.setSummaryContext({
          kind: 'timeline',
          projectId,
          title: 'Projekt-Timeline',
        });
  }

  override deactivate(): void {
    this.loadSubscription?.unsubscribe();
    this.loadSubscription = null;
    this.mutationSubscription.unsubscribe();
    this.mutationSubscription = new Subscription();
    this.isActive.set(false);
    this.projectId.set(null);
    this.events.set([]);
    this.characters.set([]);
    this.books.set([]);
    this.selectedEventId.set(null);
    this.isCreating.set(false);
    this.isLoading.set(false);
    this.loadError.set(null);
    this.resetMutationState();
    this.sideBarToggleService.closeSideBar('right');
    this.aiAssistantWorkspaceService.clearSummaryContext('timeline');
  }

  override retryLoad(): void {
    const projectId = this.projectId();
    if (projectId) {
      this.loadProjectData(projectId);
    }
  }

  override startCreate(position: TimelineStoryPosition): void {
    this.draftPosition.set(position);
    this.selectedEventId.set(null);
    this.isCreating.set(true);
    this.mutationError.set(null);
    this.sideBarToggleService.toggleSideBar('right', 'event_inspector');
  }

  override selectEvent(eventId: string): void {
    if (!this.events().some((event) => event.id === eventId)) {
      return;
    }

    this.selectedEventId.set(eventId);
    this.isCreating.set(false);
    this.mutationError.set(null);
    this.sideBarToggleService.toggleSideBar('right', 'event_inspector');
  }

  override closeDetails(): void {
    this.selectedEventId.set(null);
    this.isCreating.set(false);
    this.mutationError.set(null);
    this.sideBarToggleService.closeSideBar('right');
  }

  override saveEvent(request: TimelineEventRequest): void {
    const projectId = this.projectId();
    const selectedEvent = this.selectedEvent();
    const creating = this.isCreating();
    if (!projectId || (!creating && !selectedEvent) || this.isSaving()) {
      return;
    }

    this.mutationError.set(null);
    this.isSaving.set(true);
    let request$;
    if (creating) {
      request$ = this.timelineService.create(projectId, request);
    } else if (selectedEvent) {
      request$ = this.timelineService.update(projectId, selectedEvent.id, request);
    } else {
      return;
    }

    this.mutationSubscription.add(
      request$.subscribe({
        next: (event) => {
          this.events.update((events) =>
            sortEvents([...events.filter((item) => item.id !== event.id), event]),
          );
          this.selectedEventId.set(event.id);
          this.isCreating.set(false);
          this.isSaving.set(false);
          this.sideBarToggleService.toggleSideBar('right', 'event_inspector');
        },
        error: (error: unknown) => {
          console.error('Timeline-Event konnte nicht gespeichert werden.', error);
          this.isSaving.set(false);
          this.mutationError.set(
            'Das Timeline-Event konnte nicht gespeichert werden. Bitte versuche es erneut.',
          );
        },
      }),
    );
  }

  override deleteSelectedEvent(): void {
    const projectId = this.projectId();
    const event = this.selectedEvent();
    if (!projectId || !event || this.isDeleting()) {
      return;
    }

    this.mutationError.set(null);
    this.isDeleting.set(true);
    this.mutationSubscription.add(
      this.timelineService.delete(projectId, event.id).subscribe({
        next: () => {
          this.events.update((events) => events.filter((item) => item.id !== event.id));
          this.isDeleting.set(false);
          this.closeDetails();
        },
        error: (error: unknown) => {
          console.error('Timeline-Event konnte nicht gelöscht werden.', error);
          this.isDeleting.set(false);
          this.mutationError.set(
            'Das Timeline-Event konnte nicht gelöscht werden. Bitte versuche es erneut.',
          );
        },
      }),
    );
  }

  override canMoveSelected(direction: -1 | 1): boolean {
    const event = this.selectedEvent();
    if (!event || this.isReordering()) {
      return false;
    }

    const sectionEvents = this.getSectionEvents(event.storyPosition);
    const currentIndex = sectionEvents.findIndex((item) => item.id === event.id);
    return currentIndex + direction >= 0 && currentIndex + direction < sectionEvents.length;
  }

  override moveSelected(direction: -1 | 1): void {
    const event = this.selectedEvent();
    const projectId = this.projectId();
    if (!event || !projectId || !this.canMoveSelected(direction)) {
      return;
    }

    const sectionEvents = this.getSectionEvents(event.storyPosition);
    const currentIndex = sectionEvents.findIndex((item) => item.id === event.id);
    const targetIndex = currentIndex + direction;
    [sectionEvents[currentIndex], sectionEvents[targetIndex]] = [
      sectionEvents[targetIndex],
      sectionEvents[currentIndex],
    ];
    const eventIds = sectionEvents.map((item) => item.id);

    this.mutationError.set(null);
    this.isReordering.set(true);
    this.mutationSubscription.add(
      this.timelineService.reorder(projectId, event.storyPosition, eventIds).subscribe({
        next: () => {
          const orderById = new Map(eventIds.map((id, index) => [id, index]));
          this.events.update((events) =>
            sortEvents(
              events.map((item) =>
                item.storyPosition === event.storyPosition
                  ? { ...item, sortOrder: orderById.get(item.id)! }
                  : item,
              ),
            ),
          );
          this.isReordering.set(false);
        },
        error: (error: unknown) => {
          console.error('Timeline-Reihenfolge konnte nicht gespeichert werden.', error);
          this.isReordering.set(false);
          this.mutationError.set(
            'Die Reihenfolge konnte nicht gespeichert werden. Bitte versuche es erneut.',
          );
        },
      }),
    );
  }

  override characterName(characterId: string): string {
    const character = this.characters().find((item) => item.id === characterId);
    return character
      ? [character.firstName, character.lastName].filter(Boolean).join(' ')
      : '';
  }

  override chapterName(chapterId: string): string {
    const chapter = this.chapterOptions().find((item) => item.id === chapterId);
    return chapter ? `${chapter.title} · ${chapter.bookTitle}` : '';
  }

  private loadProjectData(projectId: string): void {
    this.loadSubscription?.unsubscribe();
    this.isLoading.set(true);
    this.loadError.set(null);
    this.loadSubscription = forkJoin({
      events: this.timelineService.getAll(projectId),
      characters: this.charactersService.getAll(projectId),
      books: this.booksService.getAll(projectId),
    }).subscribe({
      next: ({ events, characters, books }) => {
        this.events.set(sortEvents(events));
        this.characters.set(characters);
        this.books.set(books);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        console.error('Timeline-Daten konnten nicht geladen werden.', error);
        this.isLoading.set(false);
        this.loadError.set(
          'Die Timeline konnte nicht geladen werden. Bitte versuche es erneut.',
        );
      },
    });
  }

  private getSectionEvents(position: TimelineStoryPosition): TimelineEvent[] {
    return this.events()
      .filter((event) => event.storyPosition === position)
      .sort((left, right) => left.sortOrder - right.sortOrder || left.id.localeCompare(right.id));
  }

  private resetMutationState(): void {
    this.mutationError.set(null);
    this.isSaving.set(false);
    this.isDeleting.set(false);
    this.isReordering.set(false);
  }
}

function sortEvents(events: readonly TimelineEvent[]): TimelineEvent[] {
  const positionOrder: Record<TimelineStoryPosition, number> = {
    beforeStory: 0,
    duringStory: 1,
    afterStory: 2,
  };
  return [...events].sort(
    (left, right) =>
      positionOrder[left.storyPosition] - positionOrder[right.storyPosition] ||
      left.sortOrder - right.sortOrder ||
      left.id.localeCompare(right.id),
  );
}
