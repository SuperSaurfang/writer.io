import { AuthService } from './auth-service';
import { AuthServiceImpl } from './auth.service';

export { AuthService } from './auth-service';
export type { AuthenticatedUser, AuthStatus } from './auth-service';

export function provideAuthService() {
  return {
    provide: AuthService,
    useClass: AuthServiceImpl,
  };
}
