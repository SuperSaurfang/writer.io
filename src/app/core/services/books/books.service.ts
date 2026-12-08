import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';

import { APP_ENVIRONMENT } from '@environments';
import { BooksService } from './books-service';
import type { Book, BookRequest } from '@app/core/models';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class BooksServiceImpl extends BooksService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly apiUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api`;
  private readonly booksUrl = (projectId: string) =>
    `${this.apiUrl}/projects/${projectId}/books`;

  override getAll(projectId: string): Observable<readonly Book[]> {
    return this.http.get<readonly Book[]>(this.booksUrl(projectId), { withCredentials: true });
  }

  override create(projectId: string, request: BookRequest): Observable<Book> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.post<Book>(this.booksUrl(projectId), request, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override update(
    projectId: string,
    bookId: string,
    request: BookRequest,
  ): Observable<Book> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.put<Book>(`${this.booksUrl(projectId)}/${bookId}`, request, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }

  override delete(projectId: string, bookId: string): Observable<void> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.delete<void>(`${this.booksUrl(projectId)}/${bookId}`, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      );
  }
}
