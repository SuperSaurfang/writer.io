import { CharacterRelation, CharacterRelationRequest } from "@app/core/models";
import { EntityListManager } from "./entity-manager";

export type CharacterRelationManager = EntityListManager<CharacterRelation, CharacterRelationRequest>

export function createCharacterRelationManager() {
    
}