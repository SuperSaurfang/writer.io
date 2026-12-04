import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  provideBooksService,
  provideCharactersService,
  provideChaptersService,
  provideProjectsService,
  provideSideBarToggleService,
  SideBarToggleService,
} from '@app/core/services';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { LeftSideBar } from './left-side-bar';

describe('LeftSideBar', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: '' };
  let fixture: ComponentFixture<LeftSideBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeftSideBar],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideBooksService(),
        provideCharactersService(),
        provideChaptersService(),
        provideProjectsService(),
        provideSideBarToggleService(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LeftSideBar);
    fixture.detectChanges();
  });

  it('switches between the book and character overview views', () => {
    const bookOverview: HTMLElement = fixture.nativeElement.querySelector('app-book-overview');
    const characterOverview: HTMLElement =
      fixture.nativeElement.querySelector('app-character-overview');

    expect(bookOverview.hidden).toBe(false);
    expect(characterOverview.hidden).toBe(true);

    TestBed.inject(SideBarToggleService).toggleLeftSideBarView('characters');
    fixture.detectChanges();

    expect(bookOverview.hidden).toBe(true);
    expect(characterOverview.hidden).toBe(false);
    expect(characterOverview.textContent).toContain(
      'Öffne ein Projekt, um dessen Charaktere anzuzeigen.',
    );
  });
});
