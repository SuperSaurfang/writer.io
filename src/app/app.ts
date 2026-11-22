import { Component, effect, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatToolbar } from '@angular/material/toolbar';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services';

@Component({
  selector: 'app-root',
  imports: [MatIcon, MatMenu, MatMenuItem, MatMenuTrigger, MatToolbar, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly title = signal('Writer.io');
  private readonly router = inject(Router);
  private previousAuthStatus = this.auth.status();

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
