import { Directive, ElementRef, HostListener, inject } from '@angular/core';

@Directive({
  selector: '[appResize]',
})
export class ResizeDirective {
  anchor: ElementRef<HTMLElement> = inject(ElementRef<HTMLElement>);

  constructor() { 
    this.anchor.nativeElement.classList.add('resize-handle');
  }

  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent) {
    console.log('Mouse down:', event);
  }

}
