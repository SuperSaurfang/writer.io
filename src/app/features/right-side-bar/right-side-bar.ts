import { Component, inject } from '@angular/core';
import { SideBarToggleService } from '@app/core/services';
import { AiAssistantPanelComponent } from '@app/features/ai-assistant/ai-assistant-panel.component';
import { TimelineEventEditorComponent } from '@app/features/timeline/timeline-event-editor.component';

@Component({
  selector: 'app-right-side-bar',
  imports: [AiAssistantPanelComponent, TimelineEventEditorComponent],
  templateUrl: './right-side-bar.html',
  styleUrl: './right-side-bar.scss',
})
export class RightSideBar {
  private readonly sideBarToggleService = inject(SideBarToggleService);
  
  protected readonly activeView = this.sideBarToggleService.activeRightSideBarView;
}
