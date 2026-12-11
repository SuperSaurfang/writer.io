import { Component, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatMenuPanel, MatMenuTrigger } from '@angular/material/menu';

@Component({
  selector: 'app-side-bar-header',
  templateUrl: './side-bar-header.component.html',
  styleUrls: ['./side-bar-header.component.scss'],
  imports: [MatMenuTrigger, MatIconButton],
})
export class SideBarHeaderComponent {
  title = input('');
  actionLabel = input<string | null>(null);
  actionDisabled = input(false);
  menuTrigger = input<MatMenuPanel | null>(null);
  action = output<void>();

  protected callAction(): void {
    this.action.emit();
  }
}
