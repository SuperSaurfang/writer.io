import { Component, computed, effect, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatToolbar } from '@angular/material/toolbar';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services';

@Component({
  selector: 'app-root',
  imports: [MatIcon, MatMenu, MatMenuItem, MatMenuTrigger, MatToolbar, RouterLink, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly title = signal('Writer.io');
  protected readonly avatarInitials = computed(() => {
    const user = this.auth.currentUser();
    const name = user?.displayName?.trim() || user?.email?.split('@')[0]?.trim() || '';
    const initials = name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('');
    return initials.toUpperCase() || '?';
  });
  private readonly failedAvatarUrl = signal<string | null>(null);
  protected readonly avatarPictureUrl = computed(() => {
    const pictureUrl = this.auth.currentUser()?.pictureUrl;
    return pictureUrl && pictureUrl !== this.failedAvatarUrl() ? pictureUrl : null;
  });
  private readonly router = inject(Router);
  private previousAuthStatus = this.auth.status();

  protected onAvatarImageError(pictureUrl: string): void {
    this.failedAvatarUrl.set(pictureUrl);
  }

  constructor() {
    effect(() => {
      const currentAuthStatus = this.auth.status();
      const shouldReturnToLogin =
        this.previousAuthStatus === 'authenticated' &&
        currentAuthStatus === 'anonymous' &&
        this.router.url.startsWith('/app');
      this.previousAuthStatus = currentAuthStatus;

      if (shouldReturnToLogin) {
        void this.router.navigateByUrl('/').catch((error: unknown) => {
          console.error('Failed to navigate to the login page after logout.', error);
        });
      }
    });
  }
}
