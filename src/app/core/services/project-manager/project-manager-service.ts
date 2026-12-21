import { Signal } from "@angular/core";
import { Project } from "@app/core/models";

export abstract class ProjectManagerService {
    abstract get projects(): Signal<Project[]>
    abstract get currentProject(): Signal<Project | null>;

    abstract loadProject(projectId: string, forceMarkAsLastOpened?: boolean): void;
    abstract setProject(project: Project): void;
    abstract upsertProject(project: Project): void;
    abstract deleteProject(projectId: string): void;
}