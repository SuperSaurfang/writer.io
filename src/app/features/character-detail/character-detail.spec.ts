import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { provideCharactersService } from '@app/core/services';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { CharacterDetail } from './character-detail';

@Component({
  imports: [RouterOutlet],
  template: '<router-outlet></router-outlet>',
})
class CharacterDetailTestHost {}

describe('CharacterDetail', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: '' };
  let fixture: ComponentFixture<CharacterDetailTestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CharacterDetailTestHost],
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          {
            path: 'app/character/:projectId/:characterId',
            component: CharacterDetail,
          },
        ]),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideCharactersService(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterDetailTestHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads and saves all character fields, including custom field values', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/character/project-id/character-id');
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    const loadRequest = http.expectOne('/api/projects/project-id/characters/character-id');
    expect(loadRequest.request.method).toBe('GET');
    loadRequest.flush({
      id: 'character-id',
      projectId: 'project-id',
      firstName: 'Evelyn',
      lastName: 'Voss',
      nickname: 'Clockwork',
      age: 34,
      gender: 'Woman',
      appearance: 'Copper hair',
      role: 'Inventor',
      summary: 'A meticulous inventor.',
      motivation: 'Protect her family',
      goals: 'Repair the automaton',
      dreams: 'Build a safe city',
      biography: 'Born in the northern quarter.',
      customFields: {
        fields: [
          {
            key: 'pronouns',
            label: 'Pronomen',
            type: 'text',
            value: 'sie/ihr',
            order: 0,
            description: 'Verwendete Pronomen',
            options: null,
          },
        ],
      },
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    await loader
      .getHarness(MatInputHarness.with({ selector: 'input[aria-label="Vorname"]' }))
      .then((input) => input.setValue('Evelyn Marie'));
    await loader
      .getHarness(MatInputHarness.with({ selector: 'input[aria-label="Pronomen"]' }))
      .then((input) => input.setValue('sie/ihnen'));
    await loader
      .getHarness(
        MatButtonHarness.with({
          selector: 'button[aria-label="Benutzerdefiniertes Feld hinzufügen"]',
        }),
      )
      .then((button) => button.click());
    const pageLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const dialog = await pageLoader.getHarness(MatDialogHarness);
    await dialog
      .getHarness(MatInputHarness.with({ selector: 'input[aria-label="Feldname"]' }))
      .then((input) => input.setValue('Fraktion'));
    await dialog
      .getHarness(MatButtonHarness.with({ text: 'Feld hinzufügen' }))
      .then((button) => button.click());
    await loader
      .getHarness(MatInputHarness.with({ selector: 'input[aria-label="Fraktion"]' }))
      .then((input) => input.setValue('Freie Städte'));
    await loader
      .getHarness(MatButtonHarness.with({ selector: 'button[type="submit"]' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const updateRequest = http.expectOne('/api/projects/project-id/characters/character-id');
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(updateRequest.request.body).toEqual({
      firstName: 'Evelyn Marie',
      lastName: 'Voss',
      nickname: 'Clockwork',
      age: 34,
      gender: 'Woman',
      appearance: 'Copper hair',
      role: 'Inventor',
      summary: 'A meticulous inventor.',
      motivation: 'Protect her family',
      goals: 'Repair the automaton',
      dreams: 'Build a safe city',
      biography: 'Born in the northern quarter.',
      customFields: {
        fields: [
          {
            key: 'pronouns',
            label: 'Pronomen',
            type: 'text',
            value: 'sie/ihnen',
            order: 0,
            description: 'Verwendete Pronomen',
            options: null,
          },
          {
            key: 'fraktion',
            label: 'Fraktion',
            type: 'text',
            value: 'Freie Städte',
            order: 1,
            description: null,
            options: null,
          },
        ],
      },
    });
    updateRequest.flush({
      id: 'character-id',
      projectId: 'project-id',
      firstName: 'Evelyn Marie',
      lastName: 'Voss',
      nickname: 'Clockwork',
      age: 34,
      gender: 'Woman',
      appearance: 'Copper hair',
      role: 'Inventor',
      summary: 'A meticulous inventor.',
      motivation: 'Protect her family',
      goals: 'Repair the automaton',
      dreams: 'Build a safe city',
      biography: 'Born in the northern quarter.',
      customFields: {
        fields: [
          {
            key: 'pronouns',
            label: 'Pronomen',
            type: 'text',
            value: 'sie/ihnen',
            order: 0,
            description: 'Verwendete Pronomen',
            options: null,
          },
          {
            key: 'fraktion',
            label: 'Fraktion',
            type: 'text',
            value: 'Freie Städte',
            order: 1,
            description: null,
            options: null,
          },
        ],
      },
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-02T10:00:00Z',
    });

    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Änderungen wurden gespeichert.');
  });
});
