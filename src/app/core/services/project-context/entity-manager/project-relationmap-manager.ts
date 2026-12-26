import { CharacterRelationManager } from "./character-relation-manager";
import { ManagerDeps } from "./entity-manager";


export type RelationMapManager = Omit<CharacterRelationManager, "current" | "select">;

type RelationMapManagerDeps = ManagerDeps;

export function createRelationMapManager(deps: RelationMapManagerDeps): RelationMapManager {
    throw new Error('Method not implemented.');
}