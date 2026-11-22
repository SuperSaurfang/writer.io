import { Component, signal } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { ActionsBar } from '@app/features/actions-bar';
import { MainComponent } from '@app/features/main';

@Component({
  selector: 'app-root',
  imports: [
    ActionsBar,
    MainComponent,
    MatToolbar,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('Writer.io');
}
