import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { switchMap } from 'rxjs';

import { AuthService } from './auth-service';
import type { AuthenticatedUser, AuthStatus } from '@app/core/models';
import { APP_ENVIRONMENT } from '@environments';
import { Router } from '@angular/router';

interface AntiforgeryTokenResponse {
  requestToken: string;
}

@Injectable()
export class AuthServiceImpl extends AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly environment = inject(APP_ENVIRONMENT);
  private readonly authUrl = `${this.environment.apiBaseUrl.replace(/\/$/, '')}/api/auth`;

  override readonly status = signal<AuthStatus>('loading');
  override readonly error = signal<string | null>(null);
  override readonly currentUser = signal<AuthenticatedUser | null>(null);

  constructor() {
    super();
    this.loadCurrentUser();
  }

  override loginWithGoogle(): void {
    window.location.assign(`${this.authUrl}/google/login`);
  }

  override logout(): void {
    this.error.set(null);
    this.http
      .get<AntiforgeryTokenResponse>(`${this.authUrl}/antiforgery`, { withCredentials: true })
      .pipe(
        switchMap(({ requestToken }) =>
          this.http.post<void>(`${this.authUrl}/logout`, null, {
            headers: new HttpHeaders({ 'X-CSRF-TOKEN': requestToken }),
            withCredentials: true,
          }),
        ),
      )
      .subscribe({
        next: () => {
          this.handleRedirectReset();
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.handleRedirectReset();
            return;
          }

          this.reportError('Abmelden fehlgeschlagen. Bitte versuche es erneut.', error);
        },
      });
  }

  private handleRedirectReset() {
    this.currentUser.set(null);
    this.status.set('anonymous');
    this.router.navigate(['/']);
  }

  private loadCurrentUser(): void {
    this.http.get<AuthenticatedUser>(`${this.authUrl}/me`, { withCredentials: true }).subscribe({
      next: (user) => {
        this.currentUser.set(user);
        this.status.set('authenticated');
      },
      error: (error: unknown) => {
        this.currentUser.set(null);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.status.set('anonymous');
          return;
        }

        this.status.set('error');
        this.reportError('Anmeldestatus konnte nicht geladen werden.', error);
      },
    });
  }

  private reportError(message: string, error: unknown): void {
    console.error(message, error);
    this.error.set(message);
  }
}
