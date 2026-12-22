import { Component, inject } from '@angular/core';
import { SideBarToggleService } from '@app/core/services';
import { AiAssistantComponent } from './ai-assistant';
import { TimelineEventInspectorComponent } from './timeline-event-inspector';

@Component({
  selector: 'app-right-side-bar',
  imports: [AiAssistantComponent, TimelineEventInspectorComponent],
  templateUrl: './right-side-bar.html',
  styleUrl: './right-side-bar.scss',
})
export class RightSideBar {
  private readonly sideBarToggleService = inject(SideBarToggleService);
  
  protected readonly activeView = this.sideBarToggleService.activeRightSideBarView;
}
