import { inject, Injectable, signal, Signal } from '@angular/core';
import { Project } from '@app/core/models';
import { ProjectManagerService } from './project-manager-service';
import { ProjectsService } from '@app/core/services';

@Injectable()
export class ProjectManagerServiceImpl extends ProjectManagerService {
  private _projects = signal<Project[]>([]);
  private _currentProject = signal<Project | null>(null);
  private _projectService = inject(ProjectsService);

  constructor() {
    super();

    this._projectService.getAll().subscribe((projects) => {
      this._projects.set(projects);
    });
  }

  override get projects(): Signal<Project[]> {
    return this._projects.asReadonly();
  }

  override get currentProject(): Signal<Project | null> {
    return this._currentProject.asReadonly();
  }

  override setProject(project: Project): void {
    this._currentProject.set(project);
    this._projectService.markAsLastOpened(project.id).subscribe();
  }

  override loadProject(projectId: string, forceMarkAsLastOpened?: boolean): void {
    this._projectService.getById(projectId).subscribe(project => {
        this._currentProject.set(project);

        if(forceMarkAsLastOpened) {
            this._projectService.markAsLastOpened(project.id);
        }
    })
  }

  override upsertProject(project: Project): void {
    console.log(project);
    const request = {
      description: project.description,
      genre: project.genre,
      name: project.name,
    };
    if (project.id) {
      this._projectService
        .update(project.id, request)
        .subscribe((project) => this.updateProjectData(project));
    } else {
      this._projectService.create(request).subscribe((project) => this.updateProjectData(project));
    }
  }

  override deleteProject(projectId: string): void {
    this._projectService.deleteProject(projectId).subscribe(() => {
      this._projects.update((projects) => projects.filter((item) => item.id !== projectId));
    });
  }

  private updateProjectData(project: Project) {
    this._projects.update((projects) => {
      const exists = projects.some((p) => p.id === project.id);
      if (exists) {
        return projects.map((p) => (p.id === project.id ? project : p));
      }
      return [project, ...projects];
    });
  }
}
