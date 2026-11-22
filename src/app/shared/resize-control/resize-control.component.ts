import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-resize-control',
  standalone: true,
  templateUrl: './resize-control.component.html',
  styleUrl: './resize-control.component.scss',
})
export class ResizeControlComponent {
  @Output() resizeStart = new EventEmitter<PointerEvent>();
}
