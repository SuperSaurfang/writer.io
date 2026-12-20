import { Component, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '@app/core/services';
import { UserComponent, QuickNoteComponent, BreadcumbsComponent } from '@app/shared';

@Component({
  selector: 'app-root',
  imports: [MatIcon, MatToolbar, RouterOutlet, UserComponent, QuickNoteComponent, BreadcumbsComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly title = signal('Writer.io');
}
