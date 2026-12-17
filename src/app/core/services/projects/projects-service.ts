import type { Observable } from 'rxjs';
import type { CreateProjectRequest, Project, UpdateProjectRequest } from '@app/core/models';

export abstract class ProjectsService {
  abstract getAll(): Observable<readonly Project[]>;

  abstract getById(projectId: string): Observable<Project>;

  abstract markAsLastOpened(projectId: string): Observable<void>;

  abstract create(request: CreateProjectRequest): Observable<Project>;

  abstract update(projectId: string, request: UpdateProjectRequest): Observable<Project>;

  abstract deleteProject(projectId: string): Observable<void>;
}
