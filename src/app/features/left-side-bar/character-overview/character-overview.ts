import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { CharactersService, ProjectSessionService } from '@app/core/services';
import type { Character } from '@app/core/models';
import { ConfirmDeleteDialog, SideBarHeaderComponent } from '@app/shared';
import type { ConfirmDeleteDialogData } from '@app/shared';
import {
  catchError,
  distinctUntilChanged,
  filter,
  map,
  merge,
  of,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { CreateCharacterDialog } from './dialogs/create-character-dialog';
import type { CreateCharacterDialogData } from './dialogs/create-character-dialog';

@Component({
  selector: 'app-character-overview',
  imports: [MatButton, MatIcon, MatIconButton, MatProgressBar, RouterLink, SideBarHeaderComponent],
  templateUrl: './character-overview.html',
  styleUrl: './character-overview.scss',
})
export class CharacterOverview {
  private readonly router = inject(Router);
  private readonly projectSession = inject(ProjectSessionService);
  private readonly charactersService = inject(CharactersService);
  private readonly dialog = inject(MatDialog);
  private readonly refreshCharacters = new Subject<void>();

  protected readonly projectId = signal<string | null>(null);
  protected readonly characters = signal<readonly Character[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly isDeleting = signal(false);

  protected openCharacter(character: Character): void {
    this.projectSession.selectCharacter(character.id);
  }

  constructor() {
    const activeProjectIds = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.getActiveProjectId()),
      startWith(this.getActiveProjectId()),
      distinctUntilChanged(),
    );

    merge(activeProjectIds, this.refreshCharacters.pipe(map(() => this.getActiveProjectId())))
      .pipe(
        tap((projectId) => {
          this.projectId.set(projectId);
          this.characters.set([]);
          this.error.set(null);
          this.actionError.set(null);
          this.isLoading.set(projectId !== null);
        }),
        switchMap((projectId) =>
          projectId
            ? this.charactersService.getAll(projectId).pipe(
                catchError((error: unknown) => {
                  console.error('Charaktere konnten nicht geladen werden.', error);
                  this.error.set('Die Charaktere konnten nicht geladen werden.');
                  this.isLoading.set(false);
                  return of(null);
                }),
              )
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((characters) => {
        if (characters === null) {
          return;
        }

        this.characters.set(characters);
        this.isLoading.set(false);
      });
  }

  protected retry(): void {
    if (this.projectId()) {
      this.refreshCharacters.next();
    }
  }

  protected openCreateCharacterDialog(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }

    this.actionError.set(null);
    this.dialog
      .open<CreateCharacterDialog, CreateCharacterDialogData, Character>(CreateCharacterDialog, {
        data: { projectId },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((character) => {
        if (character && character.projectId === this.projectId()) {
          this.characters.update((characters) =>
            [...characters, character].sort(compareCharacters),
          );
        }
      });
  }

  protected openDeleteCharacterDialog(character: Character): void {
    const projectId = this.projectId();
    if (!projectId || this.isDeleting()) {
      return;
    }

    this.dialog
      .open<ConfirmDeleteDialog, ConfirmDeleteDialogData, boolean>(ConfirmDeleteDialog, {
        data: {
          itemType: 'Charakter',
          itemName: this.characterDisplayName(character),
        },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true || this.projectId() !== projectId || this.isDeleting()) {
          return;
        }

        this.actionError.set(null);
        this.isDeleting.set(true);
        this.charactersService.delete(projectId, character.id).subscribe({
          next: () => {
            if (this.projectId() === projectId) {
              this.characters.update((characters) =>
                characters.filter((currentCharacter) => currentCharacter.id !== character.id),
              );
            }
            this.isDeleting.set(false);
          },
          error: (error: unknown) => {
            console.error('Charakter konnte nicht gelöscht werden.', error);
            if (this.projectId() === projectId) {
              this.actionError.set(
                'Der Charakter konnte nicht gelöscht werden. Bitte versuche es erneut.',
              );
            }
            this.isDeleting.set(false);
          },
        });
      });
  }

  protected characterDisplayName(character: Character): string {
    return [character.firstName, character.lastName].filter(Boolean).join(' ');
  }

  private getActiveProjectId(): string | null {
    return this.projectSession.state().projectId;
  }
}

function compareCharacters(first: Character, second: Character): number {
  return (
    (first.lastName ?? '').localeCompare(second.lastName ?? '') ||
    first.firstName.localeCompare(second.firstName)
  );
}
