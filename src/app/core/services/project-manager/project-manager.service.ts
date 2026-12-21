import { inject, Injectable, signal, Signal } from "@angular/core";
import { Project } from "@app/core/models";
import { ProjectMangerService } from "./project-manager-service";
import { ProjectsService } from "../projects";

@Injectable()
export class ProjectMangerServiceImpl extends ProjectMangerService  {
    private _projects = signal<Project[]>([]);
    private _projectService = inject(ProjectsService);

    constructor() {
        super();

        this._projectService.getAll().subscribe(projects => {
            this._projects.set(projects)
        })
    }
    
    override get projects(): Signal<Project[]> {
       return this._projects.asReadonly();
    }

    override get currentProject(): Signal<Project> {
        throw new Error("Method not implemented.");
    }

    override addProject(project: Project): void {
        this._projects.update((projects) => [project, ...projects]);
    }

    override deleteProject(projectId: string): void {
        this._projectService.deleteProject(projectId).subscribe(() => {
            this._projects.update((projects) => projects.filter((item) => item.id !== projectId))
        })
    }
}