import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';

import { APP_ENVIRONMENT } from '@environments';
import { ProjectsService } from './projects-service';
import type { CreateProjectRequest, Project, UpdateProjectRequest } from '@app/core/models';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class ProjectsServiceImpl extends ProjectsService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly projectsUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api/projects`;
  private readonly authUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api/auth`;

  override getAll(): Observable<readonly Project[]> {
    return this.http.get<readonly Project[]>(this.projectsUrl, { withCredentials: true });
  }

  override getById(projectId: string): Observable<Project> {
    return this.http.get<Project>(`${this.projectsUrl}/${projectId}`, { withCredentials: true });
  }

  override markAsLastOpened(projectId: string): Observable<void> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.authUrl}/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.put<void>(`${this.projectsUrl}/${projectId}/last-opened`, null, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override create(request: CreateProjectRequest): Observable<Project> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.authUrl}/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.post<Project>(this.projectsUrl, request, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override update(projectId: string, request: UpdateProjectRequest): Observable<Project> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.authUrl}/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.put<Project>(`${this.projectsUrl}/${projectId}`, request, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override deleteProject(projectId: string): Observable<void> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.authUrl}/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.delete<void>(`${this.projectsUrl}/${projectId}`, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }
}
