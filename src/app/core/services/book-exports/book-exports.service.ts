import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import type { Observable } from 'rxjs';

import { APP_ENVIRONMENT } from '@environments';
import { BookExportsService } from './book-exports-service';
import type { BookExportRequest } from './book-exports-service';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class BookExportsServiceImpl extends BookExportsService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly apiUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api`;

  override export(
    projectId: string,
    bookId: string,
    request: BookExportRequest,
  ): Observable<import('@angular/common/http').HttpResponse<Blob>> {
    return this.http
      .get<AntiforgeryTokenResponse>(`${this.apiUrl}/auth/antiforgery`, {
        withCredentials: true,
      })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.post(
            `${this.apiUrl}/projects/${projectId}/books/${bookId}/export`,
            request,
            {
              headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
              withCredentials: true,
              observe: 'response',
              responseType: 'blob',
            },
          ),
        ),
      );
  }
}
