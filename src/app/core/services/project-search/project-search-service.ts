import type { Observable } from 'rxjs';
import type { ProjectSearchResult } from '@app/core/models';

export abstract class ProjectSearchService {
  abstract search(projectId: string, query: string): Observable<readonly ProjectSearchResult[]>;
}
