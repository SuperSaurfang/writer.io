import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';

import { APP_ENVIRONMENT } from '@environments';
import { BooksService } from './books-service';
import type { Book, CreateBookRequest } from './books-service';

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

  override create(projectId: string, request: CreateBookRequest): Observable<Book> {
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
}
