import { ProjectSearchService } from './project-search-service';
import { ProjectSearchServiceImpl } from './project-search.service';

export { ProjectSearchService } from './project-search-service';

export function provideProjectSearchService() {
  return {
    provide: ProjectSearchService,
    useClass: ProjectSearchServiceImpl,
  };
}
