import { Signal } from '@angular/core';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'error';

export abstract class AuthService {
  abstract readonly status: Signal<AuthStatus>;
  abstract readonly error: Signal<string | null>;

  abstract loginWithGoogle(): void;
  abstract logout(): void;
}
