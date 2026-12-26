import { Character, CharacterRelation, CharacterRelationRequest } from '@app/core/models';
import { createEnityListManager, EntityListManager, listResourceUpdater, ManagerDeps } from './entity-manager';
import { computed, inject, linkedSignal, Signal } from '@angular/core';
import { CharactersService } from '@app/core/services';
import { rxResource } from '@angular/core/rxjs-interop';
import { EMPTY, of } from 'rxjs';

export type CharacterRelationManager = EntityListManager<
  CharacterRelation,
  CharacterRelationRequest
>;

type CharacterRelationManagerDeps = ManagerDeps & {
  currentCharacter: Signal<Character | null>;
};

export function createCharacterRelationManager(deps: CharacterRelationManagerDeps): CharacterRelationManager {
  const characterService = inject(CharactersService);
  const { currentProject, currentCharacter } = deps;

  const characterRelationResource = rxResource({
    params: () => ({
      projectId: currentProject()?.id,
      characterId: currentCharacter()?.id,
    }),
    stream: ({ params }) => {
      if (!params.projectId || !params.characterId) {
        return of([]);
      }
      return characterService.getRelations(params.projectId, params.characterId);
    },
  });

  const selectedRelationId = linkedSignal<readonly CharacterRelation[], string | null>({
    source: () => (characterRelationResource.hasValue() ? characterRelationResource.value() : []),
    computation: (relations, previous) => {
      if (relations.length === 0) return null;
      if (previous && relations.some((c) => c.id === previous.value)) {
        return previous.value;
      }
      return relations[0].id;
    },
  });

  return createEnityListManager<CharacterRelation, CharacterRelationRequest>({
    currentProject: currentProject,
    currentListResource: characterRelationResource,
    selectedId: selectedRelationId,
    stateUpdater: listResourceUpdater(characterRelationResource),
    api: {
      create: (projectId, request) => {
        const characterId = currentCharacter()?.id;
        if (!characterId) return EMPTY;
       
        return characterService.createRelation(projectId, characterId, request);
      },
      update: (projectId, relationId, request) => {
        const characterId = currentCharacter()?.id;
        if (!characterId) return EMPTY;

        return characterService.updateRelation(projectId, characterId, relationId, request);
      },
      delete: (projectId, relationId) => {
        const characterId = currentCharacter()?.id;
        if (!characterId) return EMPTY;

        return characterService.deleteRelation(projectId, characterId, relationId);
      },
    }
  })
}
