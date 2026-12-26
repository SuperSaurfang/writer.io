import { signal } from "@angular/core";
import { CharacterRelationManager } from "./character-relation-manager";
import { ManagerDeps } from "./entity-manager";
import { CharacterRelationRequest } from "@app/core/models";


export type RelationMapManager = Omit<CharacterRelationManager, "current" | "select">;

type RelationMapManagerDeps = ManagerDeps;

export function createRelationMapManager(deps: RelationMapManagerDeps): RelationMapManager {
    return {
        list: signal([]),
        clear: () => {},
        isLoading: signal(false),
        create: (request: CharacterRelationRequest) => {},
        update: (relationId: string, request: CharacterRelationRequest) => {},
        delete: (relationId: string) => {}
    }
}