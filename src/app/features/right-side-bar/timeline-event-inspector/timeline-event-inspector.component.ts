import { Component, effect, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatError, MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatOption } from '@angular/material/core';
import { MatSelect } from '@angular/material/select';
import { ConfirmDeleteDialog } from '@app/shared';
import type { ConfirmDeleteDialogData } from '@app/shared';
import type { TimelineEventRequest, TimelineStoryPosition } from '@app/core/models';
import { TimelineWorkspaceService } from '@app/core/services/timeline-workspace';

const STORY_POSITIONS: readonly { value: TimelineStoryPosition; label: string }[] = [
  { value: 'beforeStory', label: 'Vor der Story' },
  { value: 'duringStory', label: 'In der Story' },
  { value: 'afterStory', label: 'Nach der Story' },
];

@Component({
  selector: 'app-timeline-event-editor',
  imports: [
    MatButton,
    MatError,
    MatFormFieldModule,
    MatIcon,
    MatIconButton,
    MatInputModule,
    MatOption,
    MatSelect,
    ReactiveFormsModule,
  ],
  templateUrl: './timeline-event-inspector.component.html',
  styleUrl: './timeline-event-inspector.component.scss',
})
export class TimelineEventInspectorComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  protected readonly workspace = inject(TimelineWorkspaceService);
  protected readonly storyPositions = STORY_POSITIONS;
  protected readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(4000)]],
    storyTimeLabel: [
      '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)],
    ],
    storyPosition: this.formBuilder.nonNullable.control<TimelineStoryPosition>('duringStory'),
    characterIds: this.formBuilder.nonNullable.control<string[]>([]),
    chapterIds: this.formBuilder.nonNullable.control<string[]>([]),
  });
  private formStateKey: string | null = null;

  constructor() {
    effect(() => {
      const active = this.workspace.isActive();
      const projectId = this.workspace.projectId();
      const isCreating = this.workspace.isCreating();
      const selectedEvent = this.workspace.selectedEvent();
      const draftPosition = this.workspace.draftPosition();
      const stateKey = active
        ? `${projectId}:${isCreating ? `new:${draftPosition}` : selectedEvent?.id ?? 'none'}`
        : null;
      if (stateKey === this.formStateKey) {
        return;
      }

      this.formStateKey = stateKey;
      this.form.reset(
        selectedEvent
          ? {
              title: selectedEvent.title,
              description: selectedEvent.description ?? '',
              storyTimeLabel: selectedEvent.storyTimeLabel,
              storyPosition: selectedEvent.storyPosition,
              characterIds: [...selectedEvent.characterIds],
              chapterIds: [...selectedEvent.chapterIds],
            }
          : {
              title: '',
              description: '',
              storyTimeLabel: '',
              storyPosition: draftPosition,
              characterIds: [],
              chapterIds: [],
            },
      );
    });
  }

  protected save(): void {
    if (this.form.invalid || this.workspace.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();
    const request: TimelineEventRequest = {
      title: formValue.title.trim(),
      description: formValue.description.trim() || null,
      storyTimeLabel: formValue.storyTimeLabel.trim(),
      storyPosition: formValue.storyPosition,
      characterIds: formValue.characterIds,
      chapterIds: formValue.chapterIds,
    };
    this.workspace.saveEvent(request);
  }

  protected deleteEvent(): void {
    const event = this.workspace.selectedEvent();
    if (!event || this.workspace.isDeleting()) {
      return;
    }

    this.dialog
      .open<ConfirmDeleteDialog, ConfirmDeleteDialogData, boolean>(ConfirmDeleteDialog, {
        data: { itemType: 'Timeline-Event', itemName: event.title },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) {
          this.workspace.deleteSelectedEvent();
        }
      });
  }
}
