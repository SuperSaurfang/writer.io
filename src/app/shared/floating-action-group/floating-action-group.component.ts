import { Component } from '@angular/core';

export type EditorAction = {
  readonly id: string;
  readonly icon: string;
  readonly label: string;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}

@Component({
  selector: 'app-floating-action-group',
  templateUrl: './floating-action-group.component.html',
  styleUrls: ['./floating-action-group.component.scss']
})
export class FloatingActionGroupComponent {}
