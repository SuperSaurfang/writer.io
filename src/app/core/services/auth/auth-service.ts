import { Signal } from '@angular/core';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'error';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  displayName: string | null;
  pictureUrl: string | null;
  lastOpenedProjectId: string | null;
}

export abstract class AuthService {
  abstract readonly status: Signal<AuthStatus>;
  abstract readonly error: Signal<string | null>;
  abstract readonly currentUser: Signal<AuthenticatedUser | null>;

  abstract loginWithGoogle(): void;
  abstract logout(): void;
}
