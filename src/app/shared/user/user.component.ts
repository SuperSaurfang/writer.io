import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatMenu, MatMenuTrigger, MatMenuItem } from '@angular/material/menu';
import { MatIcon } from '@angular/material/icon';
import { AuthService } from '@app/core/services';
import { MatDivider } from '@angular/material/divider';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
  imports: [MatMenu, MatMenuTrigger, MatMenuItem, MatIcon, RouterLink, MatDivider],
})
export class UserComponent {
  protected readonly auth = inject(AuthService);

  private readonly failedAvatarUrl = signal<string | null>(null);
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

  protected readonly avatarPictureUrl = computed(() => {
    const pictureUrl = this.auth.currentUser()?.pictureUrl;
    return pictureUrl && pictureUrl !== this.failedAvatarUrl() ? pictureUrl : null;
  });

  protected onAvatarImageError(pictureUrl: string): void {
    this.failedAvatarUrl.set(pictureUrl);
  }
}
