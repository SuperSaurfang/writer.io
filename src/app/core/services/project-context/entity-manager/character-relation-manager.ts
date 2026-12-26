import { Character, CharacterRelation, CharacterRelationRequest } from '@app/core/models';
import { EntityListManager, ManagerDeps } from './entity-manager';
import { computed, inject, linkedSignal, Signal } from '@angular/core';
import { CharactersService } from '@app/core/services';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';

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

  return {
    list: computed(() => characterRelationResource.value() ?? []),
    isLoading: characterRelationResource.isLoading,
    current: computed(() => {
      const relations = characterRelationResource.value() ?? [];
      return relations.find((r) => r.id === selectedRelationId()) ?? relations[0] ?? null;
    }),

    select: (relationId: string) => {
      selectedRelationId.set(relationId);
    },

    create: (request: CharacterRelationRequest) => {
      const projectId = currentProject()?.id;
      const characterId = currentCharacter()?.id;
      if (!projectId || !characterId) return;

      characterService.createRelation(projectId, characterId, request).subscribe((newRelation) => {
        characterRelationResource.update((list) => [...(list ?? []), newRelation]);
      });
    },

    update: (relationId: string, request: CharacterRelationRequest) => {
      const projectId = currentProject()?.id;
      const characterId = currentCharacter()?.id;
      if (!projectId || !characterId) return;

      characterService
        .updateRelation(projectId, characterId, relationId, request)
        .subscribe((updated) => {
          characterRelationResource.update((list) =>
            (list ?? []).map((r) => (r.id === relationId ? updated : r)),
          );
        });
    },

    delete: (relationId: string) => {
      const projectId = currentProject()?.id;
      const characterId = currentCharacter()?.id;
      if (!projectId || !characterId) return;

      characterService.deleteRelation(projectId, characterId, relationId).subscribe(() => {
        characterRelationResource.update((list) => (list ?? []).filter((r) => r.id !== relationId));
      });
    },
  };
}
