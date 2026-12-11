import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import type { TimelineEvent } from '@app/core/models';
import { TimelineWorkspaceService } from '@app/core/services/timeline-workspace';
import { TimelineComponent } from './timeline.component';

describe('TimelineComponent', () => {
  const event: TimelineEvent = {
    id: 'event-id',
    projectId: 'project-id',
    title: 'The coronation',
    description: 'A turning point.',
    storyTimeLabel: 'Harvest Moon 341',
    storyPosition: 'duringStory',
    sortOrder: 0,
    characterIds: [],
    chapterIds: [],
    createdAt: '',
    lastEditedAt: '',
  };
  const workspace = {
    isLoading: signal(false),
    loadError: signal<string | null>(null),
    events: signal<readonly TimelineEvent[]>([event]),
    selectedEventId: signal<string | null>(null),
    activate: vi.fn(),
    deactivate: vi.fn(),
    startCreate: vi.fn(),
    selectEvent: vi.fn(),
    characterName: vi.fn(() => ''),
  };
  let fixture: ComponentFixture<TimelineComponent>;

  beforeEach(async () => {
    workspace.events.set([event]);
    workspace.activate.mockReset();
    workspace.deactivate.mockReset();
    workspace.startCreate.mockReset();
    workspace.selectEvent.mockReset();

    await TestBed.configureTestingModule({
      imports: [TimelineComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ projectId: 'project-id' })) },
        },
        {
          provide: TimelineWorkspaceService,
          useValue: workspace,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TimelineComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('activates the project and renders each story section on the horizontal timeline', () => {
    expect(workspace.activate).toHaveBeenCalledWith('project-id');
    expect(fixture.nativeElement.querySelectorAll('.timeline-section')).toHaveLength(3);
    expect(fixture.nativeElement.querySelector('.timeline-scroll')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('The coronation');
  });

  it('reserves room for events and keeps the axis visible in empty sections', () => {
    workspace.events.set([
      event,
      { ...event, id: 'second-event', title: 'The aftermath', sortOrder: 1 },
    ]);
    fixture.detectChanges();

    const sections = fixture.nativeElement.querySelectorAll('.timeline-section');
    expect(sections[1].querySelectorAll('.timeline-event-card')).toHaveLength(2);
    expect(sections[1].style.getPropertyValue('--section-min-width')).toBe('32rem');
    expect(fixture.nativeElement.querySelectorAll('.timeline-axis')).toHaveLength(3);
    expect(sections[2].querySelector('.timeline-empty-section')).toBeTruthy();
  });

  it('starts an event in a selected story section and opens event details on selection', () => {
    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Vor der Story: Event hinzufügen"]',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(workspace.startCreate).toHaveBeenCalledWith('beforeStory');

    (fixture.nativeElement.querySelector('.timeline-event-card') as HTMLButtonElement).click();

    expect(workspace.selectEvent).toHaveBeenCalledWith('event-id');
  });
});
