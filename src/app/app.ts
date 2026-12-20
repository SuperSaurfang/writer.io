import { Component, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { MatIconButton } from '@angular/material/button';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services';
import { UserComponent } from './shared/user/user.component';

@Component({
  selector: 'app-root',
  imports: [MatIcon, MatMenu, MatMenuTrigger, MatToolbar, RouterOutlet, MatIconButton, UserComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly title = signal('Writer.io');
}
