import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResizeControlComponent } from './resize-control.component';

describe('ResizeControlComponent', () => {
  let component: ResizeControlComponent;
  let fixture: ComponentFixture<ResizeControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResizeControlComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResizeControlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
