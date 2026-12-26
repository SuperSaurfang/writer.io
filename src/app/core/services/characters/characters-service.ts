import type { Observable } from 'rxjs';
import type {
  Character,
  CharacterRelation,
  CharacterRelationRequest,
  CharacterRequest,
} from '@app/core/models';

export abstract class CharactersService {
  abstract getAll(projectId: string): Observable<readonly Character[]>;

  abstract getById(projectId: string, characterId: string): Observable<Character>;

  abstract create(projectId: string, request: CharacterRequest): Observable<Character>;

  abstract update(
    projectId: string,
    characterId: string,
    request: CharacterRequest,
  ): Observable<Character>;

  abstract delete(projectId: string, characterId: string): Observable<void>;

  abstract getRelations(
    projectId: string,
    characterId: string,
  ): Observable<readonly CharacterRelation[]>;

  abstract createRelation(
    projectId: string,
    characterId: string,
    request: CharacterRelationRequest,
  ): Observable<CharacterRelation>;

  abstract updateRelation(
    projectId: string,
    characterId: string,
    relationId: string,
    request: CharacterRelationRequest,
  ): Observable<CharacterRelation>;

  abstract deleteRelation(
    projectId: string,
    characterId: string,
    relationId: string,
  ): Observable<void>;
}
