import { Signal } from "@angular/core";
import { Project } from "@app/core/models";
import { BookManager, CharacterManager, RelationMapManager, TimelineManager, NotesManager, WorldBuilderManager } from "./entity-manager";

export abstract class ProjectContextService {
    abstract readonly currentProject: Signal<Project | null>;
    abstract get book(): BookManager;
    abstract get character(): CharacterManager;
    abstract get relationMap(): RelationMapManager;
    abstract get timeline(): TimelineManager;
    abstract get notes(): NotesManager;
    abstract get worldBuilder(): WorldBuilderManager;
}