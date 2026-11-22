import { createComponent, Directive, ElementRef, EnvironmentInjector, inject, Input, OnChanges, OnDestroy } from '@angular/core';
import { MatDrawerContainer } from '@angular/material/sidenav';
import { Subscription } from 'rxjs';
import { ResizeControlComponent } from '../resize-control/resize-control.component';

@Directive({
  selector: '[appResize]',
})
export class ResizeDirective implements OnChanges, OnDestroy {
  @Input() appResize: 'start' | 'end' = 'start';
  @Input() resizeMin = 110;
  @Input() resizeMax = 600;

  private readonly anchor = inject(ElementRef<HTMLElement>);
  private readonly drawerContainer = inject(MatDrawerContainer, { optional: true });
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly handleRef = createComponent(ResizeControlComponent, {
    environmentInjector: this.environmentInjector,
  });
  private readonly resizeSubscription: Subscription;
  private isResizing = false;
  private activePointerId: number | null = null;

  constructor() {
    this.resizeSubscription = this.handleRef.instance.resizeStart.subscribe((event) => this.onResizeStart(event));
    this.handleRef.changeDetectorRef.detectChanges();
    this.anchor.nativeElement.appendChild(this.handleRef.location.nativeElement);
  }

  ngOnChanges(): void {
    this.handleRef.location.nativeElement.classList.toggle('control-end', this.appResize === 'end');
  }

  ngOnDestroy(): void {
    this.stopResizing();
    this.resizeSubscription.unsubscribe();
    this.handleRef.destroy();
  }

  private onResizeStart(event: PointerEvent): void {
    if (event.button !== 0 || this.isResizing) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.isResizing = true;
    this.activePointerId = event.pointerId;
    this.handleRef.location.nativeElement.classList.add('is-resizing');
    document.addEventListener('pointermove', this.onPointerMove);
    document.addEventListener('pointerup', this.onPointerUp);
    document.addEventListener('pointercancel', this.onPointerUp);
  }

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.isResizing || event.pointerId !== this.activePointerId) {
      return;
    }

    const rect = this.anchor.nativeElement.getBoundingClientRect();
    const width = this.appResize === 'end'
      ? rect.right - event.clientX
      : event.clientX - rect.left;

    this.anchor.nativeElement.style.width = `${this.clamp(width)}px`;
    this.drawerContainer?.updateContentMargins();
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (event.pointerId === this.activePointerId) {
      this.stopResizing();
    }
  };

  private stopResizing(): void {
    if (!this.isResizing) {
      return;
    }

    this.isResizing = false;
    this.activePointerId = null;
    this.handleRef.location.nativeElement.classList.remove('is-resizing');
    document.removeEventListener('pointermove', this.onPointerMove);
    document.removeEventListener('pointerup', this.onPointerUp);
    document.removeEventListener('pointercancel', this.onPointerUp);
  }

  private clamp(width: number): number {
    return Math.min(this.resizeMax, Math.max(this.resizeMin, width));
  }
}
