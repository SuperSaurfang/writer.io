import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { APP_ENVIRONMENT } from '@environments';
import type { ProjectSearchResult } from '@app/core/models';
import { ProjectSearchService } from './project-search-service';

@Injectable()
export class ProjectSearchServiceImpl extends ProjectSearchService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly apiUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api`;

  override search(projectId: string, query: string): Observable<readonly ProjectSearchResult[]> {
    return this.http.get<readonly ProjectSearchResult[]>(
      `${this.apiUrl}/projects/${projectId}/search`,
      {
        params: new HttpParams().set('query', query),
        withCredentials: true,
      },
    );
  }
}
