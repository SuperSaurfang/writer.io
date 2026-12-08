export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'error';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  displayName: string | null;
  pictureUrl: string | null;
  lastOpenedProjectId: string | null;
}
