import { Signal } from '@angular/core';
import type { AuthenticatedUser, AuthStatus } from '@app/core/models';

export abstract class AuthService {
  abstract readonly status: Signal<AuthStatus>;
  abstract readonly error: Signal<string | null>;
  abstract readonly currentUser: Signal<AuthenticatedUser | null>;

  abstract loginWithGoogle(): void;
  abstract logout(): void;
}
