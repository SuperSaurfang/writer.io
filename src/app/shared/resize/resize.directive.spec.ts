import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResizeDirective } from './resize.directive';

@Component({
  imports: [ResizeDirective],
  template: '<div appResize="end"></div>',
})
class ResizeHost {}

describe('Directive: Resize', () => {
  let fixture: ComponentFixture<ResizeHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResizeHost],
    }).compileComponents();
  });

  it('should attach the resize control on the selected side', () => {
    fixture = TestBed.createComponent(ResizeHost);
    fixture.detectChanges();

    const control = fixture.nativeElement.querySelector('app-resize-control');

    expect(control).toBeTruthy();
    expect(control.classList.contains('control-end')).toBe(true);
  });
});
