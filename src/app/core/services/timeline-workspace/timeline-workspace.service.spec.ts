import { TestBed } from '@angular/core/testing';
import { BooksService } from '@app/core/services/books';
import { CharactersService } from '@app/core/services/characters';
import { SideBarToggleService } from '@app/core/services/side-bar-toggle';
import { TimelineService } from '@app/core/services/timeline';
import type { TimelineEvent } from '@app/core/models';
import { of } from 'rxjs';
import { provideTimelineWorkspaceService } from './index';
import { TimelineWorkspaceService } from './timeline-workspace-service';

const testEvents: readonly TimelineEvent[] = [
  {
    id: 'event-1',
    projectId: 'project-id',
    title: 'First event',
    description: null,
    storyTimeLabel: 'Before',
    storyPosition: 'duringStory',
    sortOrder: 0,
    characterIds: [],
    chapterIds: [],
    createdAt: '',
    lastEditedAt: '',
  },
  {
    id: 'event-2',
    projectId: 'project-id',
    title: 'Second event',
    description: null,
    storyTimeLabel: 'After',
    storyPosition: 'duringStory',
    sortOrder: 1,
    characterIds: [],
    chapterIds: [],
    createdAt: '',
    lastEditedAt: '',
  },
];

describe('TimelineWorkspaceService', () => {
  const setSideBarOpen = vi.fn();
  const reorder = vi.fn(() => of(undefined));

  beforeEach(() => {
    setSideBarOpen.mockReset();
    reorder.mockReset();
    reorder.mockReturnValue(of(undefined));

    TestBed.configureTestingModule({
      providers: [
        provideTimelineWorkspaceService(),
        {
          provide: TimelineService,
          useValue: {
            getAll: vi.fn(() => of(testEvents)),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
            reorder,
          },
        },
        {
          provide: CharactersService,
          useValue: { getAll: vi.fn(() => of([])) },
        },
        {
          provide: BooksService,
          useValue: { getAll: vi.fn(() => of([])) },
        },
        {
          provide: SideBarToggleService,
          useValue: { setSideBarOpen },
        },
      ],
    });
  });

  it('loads a project and closes the left sidebar, then opens details on selection', () => {
    const workspace = TestBed.inject(TimelineWorkspaceService);

    workspace.activate('project-id');

    expect(workspace.events()).toEqual(testEvents);
    expect(setSideBarOpen).toHaveBeenCalledWith('left', false);
    expect(setSideBarOpen).toHaveBeenCalledWith('right', false);

    workspace.selectEvent('event-1');

    expect(workspace.selectedEvent()?.id).toBe('event-1');
    expect(setSideBarOpen).toHaveBeenCalledWith('right', true);
  });

  it('persists manual ordering within the selected event section', () => {
    const workspace = TestBed.inject(TimelineWorkspaceService);
    workspace.activate('project-id');
    workspace.selectEvent('event-2');

    workspace.moveSelected(-1);

    expect(reorder).toHaveBeenCalledWith('project-id', 'duringStory', ['event-2', 'event-1']);
    expect(workspace.events().map((event) => [event.id, event.sortOrder])).toEqual([
      ['event-2', 0],
      ['event-1', 1],
    ]);
  });
});
