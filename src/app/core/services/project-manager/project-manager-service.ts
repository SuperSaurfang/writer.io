import { Signal } from "@angular/core";
import { Project } from "@app/core/models";

export abstract class ProjectMangerService {
    abstract get projects(): Signal<Project[]>
    abstract get currentProject(): Signal<Project>;

    abstract addProject(project: Project): void;
    abstract deleteProject(projectId: string): void;
}