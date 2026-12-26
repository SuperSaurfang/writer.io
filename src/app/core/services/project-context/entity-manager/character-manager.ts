import { Character, CharacterRequest } from "@app/core/models";
import { EntityListManager, ManagerDeps } from "./entity-manager";
import { CharacterRelationManager } from './character-relation-manager'

export type CharacterManager = EntityListManager<Character, CharacterRequest> & {
    readonly relation: CharacterRelationManager;
}

type CharacterManagerDeps = ManagerDeps;

export function createCharacterManager(deps: CharacterManagerDeps): CharacterManager {
    throw new Error('Method not implemented.');
}