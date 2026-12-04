import { Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { DialogActions } from './dialog-actions';

export type DeletableItemType = 'Projekt' | 'Buch' | 'Kapitel' | 'Charakter';

export interface ConfirmDeleteDialogData {
  itemType: DeletableItemType;
  itemName: string;
}

@Component({
  selector: 'app-confirm-delete-dialog',
  imports: [DialogActions, MatDialogContent, MatDialogTitle],
  templateUrl: './confirm-delete-dialog.html',
})
export class ConfirmDeleteDialog {
  protected readonly data = inject<ConfirmDeleteDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ConfirmDeleteDialog, boolean>);

  protected itemDescription(): string {
    return this.data.itemType === 'Charakter' ? 'den Charakter' : `das ${this.data.itemType}`;
  }

  protected cancel(): void {
    this.dialogRef.close(false);
  }

  protected confirm(): void {
    this.dialogRef.close(true);
  }
}
