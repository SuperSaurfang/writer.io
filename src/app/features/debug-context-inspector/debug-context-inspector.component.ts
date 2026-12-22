import { Component, HostListener, inject, isDevMode, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { ProjectContextService, ProjectManagerService } from '@app/core/services';

@Component({
  selector: 'app-debug-context-inspector',
  templateUrl: './debug-context-inspector.component.html',
  styleUrls: ['./debug-context-inspector.component.scss'],
  imports: [
    JsonPipe
  ]
})
export class DebugContextInspectorComponent {
  protected readonly ctx = inject(ProjectContextService);
  protected readonly manager = inject(ProjectManagerService);
  protected readonly isOpen = signal(false);
  protected readonly devMode = isDevMode();

  // Per Shortcut Ctrl + Shift + D ein-/ausblenden
  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (this.devMode && event.ctrlKey && event.shiftKey && event.key === 'D') {
      event.preventDefault();
      this.isOpen.update((v) => !v);
    }
  }
}
