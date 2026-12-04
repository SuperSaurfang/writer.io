import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';

import { APP_ENVIRONMENT } from '@environments';
import { CharactersService } from './characters-service';
import type {
  Character,
  CharacterRelation,
  CreateCharacterRequest,
  CreateCharacterRelationRequest,
  UpdateCharacterRequest,
  UpdateCharacterRelationRequest,
} from './characters-service';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class CharactersServiceImpl extends CharactersService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly apiUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api`;
  private readonly charactersUrl = (projectId: string) =>
    `${this.apiUrl}/projects/${projectId}/characters`;
  private readonly relationsUrl = (projectId: string, characterId: string) =>
    `${this.charactersUrl(projectId)}/${characterId}/relations`;

  override getAll(projectId: string): Observable<readonly Character[]> {
    return this.http.get<readonly Character[]>(this.charactersUrl(projectId), {
      withCredentials: true,
    });
  }

  override getById(projectId: string, characterId: string): Observable<Character> {
    return this.http.get<Character>(`${this.charactersUrl(projectId)}/${characterId}`, {
      withCredentials: true,
    });
  }

  override create(projectId: string, request: CreateCharacterRequest): Observable<Character> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, {
        withCredentials: true,
      })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.post<Character>(this.charactersUrl(projectId), request, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override update(
    projectId: string,
    characterId: string,
    request: UpdateCharacterRequest,
  ): Observable<Character> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, {
        withCredentials: true,
      })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.put<Character>(`${this.charactersUrl(projectId)}/${characterId}`, request, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override delete(projectId: string, characterId: string): Observable<void> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, {
        withCredentials: true,
      })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.delete<void>(`${this.charactersUrl(projectId)}/${characterId}`, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override getRelations(
    projectId: string,
    characterId: string,
  ): Observable<readonly CharacterRelation[]> {
    return this.http.get<readonly CharacterRelation[]>(
      this.relationsUrl(projectId, characterId),
      { withCredentials: true },
    );
  }

  override createRelation(
    projectId: string,
    characterId: string,
    request: CreateCharacterRelationRequest,
  ): Observable<CharacterRelation> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, {
        withCredentials: true,
      })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.post<CharacterRelation>(this.relationsUrl(projectId, characterId), request, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override updateRelation(
    projectId: string,
    characterId: string,
    relationId: string,
    request: UpdateCharacterRelationRequest,
  ): Observable<CharacterRelation> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, {
        withCredentials: true,
      })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.put<CharacterRelation>(
            `${this.relationsUrl(projectId, characterId)}/${relationId}`,
            request,
            {
              headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
              withCredentials: true,
            },
          ),
        ),
      );
  }

  override deleteRelation(
    projectId: string,
    characterId: string,
    relationId: string,
  ): Observable<void> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, {
        withCredentials: true,
      })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.delete<void>(`${this.relationsUrl(projectId, characterId)}/${relationId}`, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }
}
