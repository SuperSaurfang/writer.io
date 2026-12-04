import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { provideRouter, Router } from '@angular/router';
import {
  AuthService,
  SideBarToggleService,
  provideAuthService,
  provideBooksService,
  provideCharactersService,
  provideChaptersService,
  provideProjectsService,
  provideSideBarToggleService,
} from '@app/core/services';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: '' };
  const authUrl = `${testEnvironment.apiBaseUrl}/api/auth`;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideAuthService(),
        provideBooksService(),
        provideCharactersService(),
        provideChaptersService(),
        provideProjectsService(),
        provideSideBarToggleService(),
      ],
    }).compileComponents();
  });

  function createAuthenticatedFixture(
    pictureUrl: string | null = null,
    lastOpenedProjectId: string | null = null,
  ) {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne(`${authUrl}/me`).flush({
      id: 'user-id',
      email: 'ada@example.com',
      displayName: 'Ada Lovelace',
      pictureUrl,
      lastOpenedProjectId,
    });
    fixture.detectChanges();
    return fixture;
  }

  function createAnonymousFixture() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${authUrl}/me`)
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    return fixture;
  }

  it('should create the app', () => {
    const fixture = createAuthenticatedFixture();
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the app toolbar above the root router outlet', async () => {
    const fixture = createAuthenticatedFixture();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.app-toolbar span')?.textContent?.trim()).toBe('Writer.io');
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('should show the create-project entry in the user menu', async () => {
    const fixture = createAuthenticatedFixture();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const menu = await loader.getHarness(MatMenuHarness);
    await menu.open();

    const items = await menu.getItems();
    expect(items).toHaveLength(2);
    expect(await items[0].getText()).toContain('Neues Projekt anlegen');
    expect(await items[0].isDisabled()).toBe(false);
    expect(await items[1].getText()).toContain('Abmelden');
    expect(await items[1].isDisabled()).toBe(false);

    await menu.close();
  });

  it('should navigate to the project list from the user menu', async () => {
    const fixture = createAuthenticatedFixture();
    const router = TestBed.inject(Router);
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);

    await menu.open();
    await menu.clickItem({ text: /Neues Projekt anlegen/ });
    await fixture.whenStable();

    expect(router.url).toBe('/app/projects');
    const projectsRequest = TestBed.inject(HttpTestingController).expectOne('/api/projects');
    expect(projectsRequest.request.method).toBe('GET');
    expect(projectsRequest.request.withCredentials).toBe(true);
    projectsRequest.flush([]);

    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-projects h1')?.textContent?.trim()).toBe(
      'Meine Projekte',
    );
  });

  it('should show the project overview in the sidebar and restore it from the project editor', async () => {
    const fixture = createAuthenticatedFixture();
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const sideBarToggleService = TestBed.inject(SideBarToggleService);
    sideBarToggleService.setSideBarOpen('left', true);
    sideBarToggleService.setSideBarOpen('right', true);

    await router.navigateByUrl('/app/projects');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/projects').flush([]);

    expect(sideBarToggleService.isSideBarOpen()).toEqual({ left: false, right: false });

    await router.navigateByUrl('/app/write/project-id');
    fixture.detectChanges();
    http.expectOne(`${authUrl}/antiforgery`).flush({ requestToken: 'request-token' });
    const rememberProjectRequest = http.expectOne('/api/projects/project-id/last-opened');
    expect(rememberProjectRequest.request.method).toBe('PUT');
    rememberProjectRequest.flush(null, { status: 204, statusText: 'No Content' });
    http.expectOne('/api/projects/project-id').flush({
      id: 'project-id',
      name: 'The Clockwork Garden',
      description: null,
      genre: 'Fantasy',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
    http.expectOne('/api/projects/project-id/books').flush([]);
    fixture.detectChanges();

    expect(sideBarToggleService.isSideBarOpen()).toEqual({ left: true, right: false });
    expect(fixture.nativeElement.querySelector('.project-header h2')?.textContent?.trim()).toBe(
      'The Clockwork Garden',
    );
  });

  it('opens the last project automatically after login', async () => {
    const fixture = createAuthenticatedFixture(null, 'project-id');
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);

    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(router.url).toBe('/app/write/project-id');

    http.expectOne(`${authUrl}/antiforgery`).flush({ requestToken: 'request-token' });
    const rememberProjectRequest = http.expectOne('/api/projects/project-id/last-opened');
    expect(rememberProjectRequest.request.method).toBe('PUT');
    rememberProjectRequest.flush(null, { status: 204, statusText: 'No Content' });
    http.expectOne('/api/projects/project-id').flush({
      id: 'project-id',
      name: 'The Clockwork Garden',
      description: null,
      genre: 'Fantasy',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
    http.expectOne('/api/projects/project-id/books').flush([]);

    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.project-header h2')?.textContent?.trim()).toBe(
      'The Clockwork Garden',
    );
  });

  it('should show initials when the user has no profile picture', () => {
    const fixture = createAuthenticatedFixture();

    expect(fixture.nativeElement.querySelector('.user-initials')?.textContent?.trim()).toBe('AL');
    expect(fixture.nativeElement.querySelector('.user-avatar')).toBeNull();
  });

  it('should show the provider profile picture when available', () => {
    const pictureUrl = 'https://lh3.googleusercontent.com/profile-photo';
    const fixture = createAuthenticatedFixture(pictureUrl);
    const avatar = fixture.nativeElement.querySelector('.user-avatar') as HTMLImageElement | null;

    expect(avatar?.getAttribute('src')).toBe(pictureUrl);
    expect(avatar?.getAttribute('referrerpolicy')).toBe('no-referrer');
    expect(fixture.nativeElement.querySelector('.user-initials')).toBeNull();
  });

  it('should fall back to initials when the profile picture fails to load', () => {
    const fixture = createAuthenticatedFixture('https://lh3.googleusercontent.com/profile-photo');
    const avatar = fixture.nativeElement.querySelector('.user-avatar') as HTMLImageElement | null;

    avatar?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.user-avatar')).toBeNull();
    expect(fixture.nativeElement.querySelector('.user-initials')?.textContent?.trim()).toBe('AL');
  });

  it('should log out with an antiforgery token', async () => {
    const fixture = createAuthenticatedFixture();
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    await menu.open();
    await menu.clickItem({ text: /Abmelden/ });

    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${authUrl}/antiforgery`).flush({
      requestToken: 'request-token',
    });
    const logoutRequest = http.expectOne(`${authUrl}/logout`);
    expect(logoutRequest.request.method).toBe('POST');
    expect(logoutRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(logoutRequest.request.withCredentials).toBe(true);
    logoutRequest.flush(null);

    fixture.detectChanges();
    await fixture.whenStable();
    expect(TestBed.inject(AuthService).status()).toBe('anonymous');
  });

  it('should show the login page for anonymous users and protect app routes', async () => {
    const fixture = createAnonymousFixture();
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/app/write');
    fixture.detectChanges();

    expect(router.url).toBe('/');
    expect(fixture.nativeElement.querySelector('app-login')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('mat-card')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('mat-card-actions button')).toBeTruthy();
  });

  it('should render the write view inside the main section', async () => {
    const fixture = createAuthenticatedFixture();
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    fixture.detectChanges();

    expect(router.url).toBe('/app/write');
    expect(fixture.nativeElement.querySelector('app-main-section app-story-editor')).toBeTruthy();
  });

  it('should load a chapter from its dedicated editor route', async () => {
    const fixture = createAuthenticatedFixture();
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);

    await router.navigateByUrl('/app/write/project-id/books/book-id/chapters/chapter-id');
    fixture.detectChanges();

    http.expectOne(`${authUrl}/antiforgery`).flush({ requestToken: 'request-token' });
    http.expectOne('/api/projects/project-id/last-opened').flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    http.expectOne('/api/projects/project-id').flush({
      id: 'project-id',
      name: 'The Clockwork Garden',
      description: null,
      genre: 'Fantasy',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
    http.expectOne('/api/projects/project-id/books').flush([]);
    http.expectOne('/api/projects/project-id/books/book-id/chapters/chapter-id').flush({
      id: 'chapter-id',
      bookId: 'book-id',
      title: 'The Arrival',
      markdownContent: '# An independent manuscript heading\n\nChapter text.',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });

    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-story-editor')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.chapter-header')).toBeNull();
  });
});
