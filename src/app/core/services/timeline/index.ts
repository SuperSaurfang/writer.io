import { TimelineService } from './timeline-service';
import { TimelineServiceImpl } from './timeline.service';

export * from './timeline-service';

export function provideTimelineService() {
  return {
    provide: TimelineService,
    useClass: TimelineServiceImpl,
  };
}
