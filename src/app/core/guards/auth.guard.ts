import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';
import { AuthService } from '@app/core/services';

function resolvedAuthStatus() {
  const auth = inject(AuthService);
  return toObservable(auth.status).pipe(
    filter((status) => status !== 'loading'),
    take(1),
  );
}

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return resolvedAuthStatus().pipe(
    map((status) => (status === 'authenticated' ? true : router.createUrlTree(['/']))),
  );
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return resolvedAuthStatus().pipe(
    map((status) => {
      if (status !== 'authenticated') {
        return true;
      }

      const lastOpenedProjectId = auth.currentUser()?.lastOpenedProjectId;
      return lastOpenedProjectId
        ? router.createUrlTree(['/app/write', lastOpenedProjectId])
        : router.createUrlTree(['/app']);
    }),
  );
};
