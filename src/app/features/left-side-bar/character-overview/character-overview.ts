import { Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ProjectContextService } from '@app/core/services';
import type { Character, CharacterRequest } from '@app/core/models';
import { SideBarHeaderComponent, SideBarListComponent, SideBarListItemComponent } from '@app/shared';
import { CreateCharacterDialog, ConfirmDeleteDialog, ConfirmDeleteDialogData } from '@app/dialogs';

@Component({
  selector: 'app-character-overview',
  imports: [MatButton, MatIcon, MatIconButton, RouterLink, SideBarHeaderComponent, SideBarListComponent, SideBarListItemComponent],
  templateUrl: './character-overview.html',
  styleUrl: './character-overview.scss',
})
export class CharacterOverview {
  private readonly ctx = inject(ProjectContextService);

  private readonly dialog = inject(MatDialog);
  public characters = this.ctx.character.list;

  protected openCreateCharacterDialog(): void {
    const project = this.ctx.currentProject();
    if (!project) {
      return;
    }

    this.dialog
      .open<CreateCharacterDialog, unknown, CharacterRequest>(CreateCharacterDialog, {
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((characterRequest) => {
        if(!characterRequest) return;

        this.ctx.character.create(characterRequest)
      });
  }

  protected openCharacter(character: Character): void {
    this.ctx.character.select(character.id)
  }

  protected openDeleteCharacterDialog(character: Character): void {
    const project = this.ctx.currentProject();
    if (!project) {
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
        if (confirmed !== true) {
          return;
        }

        this.ctx.character.delete(character.id);
      });
  }

  protected characterDisplayName(character: Character): string {
    return [character.firstName, character.lastName].filter(Boolean).join(' ');
  }
}