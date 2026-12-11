import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSideBarToggleService } from '@app/core/services';
import { ActionsBar } from './actions-bar';

describe('ActionsBar', () => {
  let component: ActionsBar;
  let fixture: ComponentFixture<ActionsBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActionsBar],
      providers: [provideRouter([]), provideSideBarToggleService()],
    }).compileComponents();

    fixture = TestBed.createComponent(ActionsBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggles the book overview from the action bar', () => {
    const bookOverviewButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="Buchübersicht öffnen oder schließen"]',
    );

    expect(bookOverviewButton.getAttribute('aria-pressed')).toBe('true');

    bookOverviewButton.click();
    fixture.detectChanges();

    expect(bookOverviewButton.getAttribute('aria-pressed')).toBe('false');

    const characterOverviewButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="Charakterübersicht öffnen oder schließen"]',
    );
    characterOverviewButton.click();
    fixture.detectChanges();

    expect(bookOverviewButton.getAttribute('aria-pressed')).toBe('false');
    expect(characterOverviewButton.getAttribute('aria-pressed')).toBe('true');

    characterOverviewButton.click();
    fixture.detectChanges();

    expect(characterOverviewButton.getAttribute('aria-pressed')).toBe('false');

    bookOverviewButton.click();
    fixture.detectChanges();

    expect(bookOverviewButton.getAttribute('aria-pressed')).toBe('true');
  });
});
