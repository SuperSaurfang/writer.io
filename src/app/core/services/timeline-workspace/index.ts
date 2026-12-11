import { TimelineWorkspaceService } from "./timeline-workspace-service";
import { TimelineWorkspaceServiceImpl } from "./timeline-workspace.service";

export * from './timeline-workspace-service';

export function provideTimelineWorkspaceService() {
  return {
    provide: TimelineWorkspaceService,
    useClass: TimelineWorkspaceServiceImpl,
  };
}