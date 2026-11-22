import type { Observable } from 'rxjs';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  genre: string | null;
  createdAt: string;
  lastEditedAt: string;
}

export interface CreateProjectRequest {
  name: string;
  description: string | null;
  genre: string | null;
}

export abstract class ProjectsService {
  abstract getAll(): Observable<readonly Project[]>;

  abstract getById(projectId: string): Observable<Project>;

  abstract markAsLastOpened(projectId: string): Observable<void>;

  abstract create(request: CreateProjectRequest): Observable<Project>;

  abstract deleteProject(projectId: string): Observable<void>;
}
