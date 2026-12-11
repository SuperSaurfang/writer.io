import { Component, effect, inject } from '@angular/core';
import { AiAssistantWorkspaceService } from '@app/core/services/ai-assistant-workspace';
import { TimelineWorkspaceService } from '@app/core/services/timeline-workspace';
import { AiAssistantPanelComponent } from '@app/features/ai-assistant/ai-assistant-panel.component';
import { TimelineEventEditorComponent } from '@app/features/timeline/timeline-event-editor.component';

@Component({
  selector: 'app-right-side-bar',
  imports: [AiAssistantPanelComponent, TimelineEventEditorComponent],
  templateUrl: './right-side-bar.html',
  styleUrl: './right-side-bar.scss',
})
export class RightSideBar {
  protected readonly aiAssistantWorkspace = inject(AiAssistantWorkspaceService);
  protected readonly timelineWorkspace = inject(TimelineWorkspaceService);

  constructor() {
    effect(() => {
      const projectId = this.timelineWorkspace.projectId();
      if (this.timelineWorkspace.isActive() && projectId) {
        this.aiAssistantWorkspace.setSummaryContext({
          kind: 'timeline',
          projectId,
          title: 'Projekt-Timeline',
        });
      } else {
        this.aiAssistantWorkspace.clearSummaryContext('timeline');
      }
    });
  }
}
