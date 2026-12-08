import { ProjectsService } from './projects-service';
import { ProjectsServiceImpl } from './projects.service';

export { ProjectsService } from './projects-service';

export function provideProjectsService() {
  return {
    provide: ProjectsService,
    useClass: ProjectsServiceImpl,
  };
}
