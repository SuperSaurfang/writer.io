import { Component, inject } from '@angular/core';
import { TimelineWorkspaceService } from '@app/core/services/timeline-workspace';
import { TimelineEventEditorComponent } from '@app/features/timeline/timeline-event-editor.component';

@Component({
  selector: 'app-right-side-bar',
  imports: [TimelineEventEditorComponent],
  templateUrl: './right-side-bar.html',
  styleUrl: './right-side-bar.scss',
})
export class RightSideBar {
  protected readonly timelineWorkspace = inject(TimelineWorkspaceService);
}
