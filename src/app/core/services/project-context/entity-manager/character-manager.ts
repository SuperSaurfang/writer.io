import { Character, CharacterRequest } from '@app/core/models';
import { EntityListManager, ManagerDeps } from './entity-manager';
import {
  CharacterRelationManager,
  createCharacterRelationManager,
} from './character-relation-manager';
import { computed, inject, linkedSignal } from '@angular/core';
import { CharactersService } from '@app/core/services';
import { rxResource } from '@angular/core/rxjs-interop';

export type CharacterManager = EntityListManager<Character, CharacterRequest> & {
  readonly relation: CharacterRelationManager;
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

  return {
    list: computed(() => charactersResource.value() ?? []),
    isLoading: charactersResource.isLoading,
    current: currentCharacter,
    relation: characterRelationManager,

    select: (characterId: string) => {
      selectedCharacterId.set(characterId);
    },

    create: (request: CharacterRequest) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      characterService.create(projectId, request).subscribe((newCharacter) => {
        charactersResource.update((list) => [...(list ?? []), newCharacter]);
      });
    },

    update: (characterId: string, request: CharacterRequest) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      characterService.update(projectId, characterId, request).subscribe((updatedBook) => {
        charactersResource.update((list) =>
          (list ?? []).map((c) => (c.id === characterId ? updatedBook : c)),
        );
      });
    },

    delete: (characterId: string) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      characterService.delete(projectId, characterId).subscribe(() => {
        charactersResource.update((list) => (list ?? []).filter((c) => c.id !== characterId));
      });
    },
  };
}
