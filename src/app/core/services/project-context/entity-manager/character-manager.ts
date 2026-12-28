import { Character, CharacterCustomField, CharacterRequest } from '@app/core/models';
import { createEnityListManager, EntityListManager, listResourceUpdater, ManagerDeps } from './entity-manager';
import {
  CharacterRelationManager,
  createCharacterRelationManager,
} from './character-relation-manager';
import { computed, inject, linkedSignal } from '@angular/core';
import { CharactersService } from '@app/core/services';
import { rxResource } from '@angular/core/rxjs-interop';

export type CharacterManager = EntityListManager<Character, CharacterRequest> & {
  readonly relation: CharacterRelationManager;
  addCustomField(customField: CharacterCustomField): void
  removeCustomField(customFieldKey: string): void
};

type CharacterManagerDeps = ManagerDeps;

export function createCharacterManager(deps: CharacterManagerDeps): CharacterManager {
  const characterService = inject(CharactersService);
  const { currentProject } = deps;

  const selectedCharacterId = linkedSignal<readonly Character[], string | null>({
    source: () => (charactersResource.hasValue() ? charactersResource.value() : []),
    computation: (chars, previous) => {
      if (chars.length === 0) return null;
      if (previous && chars.some((c) => c.id === previous.value)) {
        return previous.value;
      }
      return chars[0].id;
    },
  });

  const charactersResource = rxResource({
    params: () => currentProject()?.id,
    stream: ({ params: projectId }) => characterService.getAll(projectId),
  });

  const currentCharacter = computed(() => {
    const characters = charactersResource.value() ?? [];
    return characters.find((c) => c.id === selectedCharacterId()) ?? characters[0] ?? null;
  });

  const characterRelationManager = createCharacterRelationManager({
    currentProject: currentProject,
    currentCharacter: currentCharacter,
  });

  const entityManager = createEnityListManager<Character, CharacterRequest>({
    currentProject: currentProject,
    currentListResource: charactersResource,
    selectedId: selectedCharacterId,
    stateUpdater: listResourceUpdater(charactersResource),
    api: {
      create: (projectId, request) => characterService.create(projectId, request),
      update: (projectId, characterId, request) => characterService.update(projectId, characterId, request),
      delete: (projectId, characterId) => characterService.delete(projectId, characterId)
    }
  })

  return {
    ...entityManager,
    relation: characterRelationManager,
    addCustomField: (customField: CharacterCustomField) => {
      charactersResource.update((values) => {
        return values?.map((c) => {
          if(c.id !== selectedCharacterId()) {
            return c;
          }

          return {
            ...c,
            customFields: {
              fields: [...c.customFields.fields, customField]
            }
          }
        })
      })
    },
    removeCustomField: (customFieldKey: string) => {
      charactersResource.update((values) => {
        return values?.map((c) => {
          if(c.id !== selectedCharacterId()) {
            return c;
          }

          return {
            ...c,
            customFields: {
              fields: c.customFields.fields.filter((f) => f.key !== customFieldKey)
            }
          }
        })
      })
    }
  }
}
