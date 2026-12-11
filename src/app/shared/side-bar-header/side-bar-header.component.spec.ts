import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SideBarHeaderComponent } from './side-bar-header.component';

describe('SideBarHeaderComponent', () => {
  let component: SideBarHeaderComponent;
  let fixture: ComponentFixture<SideBarHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SideBarHeaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SideBarHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Charaktere');
    fixture.detectChanges();
  });

  it('renders the title and accessible action label', () => {
    fixture.componentRef.setInput('actionLabel', 'Charakter anlegen');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('Charaktere');
    expect(
      fixture.nativeElement.querySelector('button').getAttribute('aria-label'),
    ).toBe('Charakter anlegen');
  });

  it('emits the action when the button is clicked', () => {
    fixture.componentRef.setInput('actionLabel', 'Charakter anlegen');
    fixture.detectChanges();

    let actionEmitted = false;
    component.action.subscribe(() => {
      actionEmitted = true;
    });

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(actionEmitted).toBe(true);
  });

  it('disables the action button when requested', () => {
    fixture.componentRef.setInput('actionLabel', 'Charakter anlegen');
    fixture.componentRef.setInput('actionDisabled', true);
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('button') as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it('hides the action button when no action or menu is configured', () => {
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
});
