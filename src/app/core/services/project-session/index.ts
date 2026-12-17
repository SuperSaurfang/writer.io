import { ProjectSessionService } from './project-session-service';
import { ProjectSessionServiceImpl } from './project-session.service';

export { ProjectSessionService } from './project-session-service';

export function provideProjectSessionService() {
  return {
    provide: ProjectSessionService,
    useClass: ProjectSessionServiceImpl,
  };
}
