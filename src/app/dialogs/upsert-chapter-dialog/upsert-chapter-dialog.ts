import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import type { ChapterRequest, ChapterSummary } from '@app/core/models';
import { DialogActions } from '@app/shared';
import { form, maxLength, pattern, required, FormField } from '@angular/forms/signals';

export interface UpsertChapterDialogData {
  projectId: string;
  bookId: string;
  bookTitle: string;
  chapter?: Pick<ChapterSummary, 'id' | 'title'>;
}

type ChapterFormModel = {
  title: string;
}

@Component({
  selector: 'app-create-chapter-dialog',
  imports: [
    MatDialogContent,
    MatDialogTitle,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    DialogActions,
    FormField
],
  templateUrl: './upsert-chapter-dialog.html',
})
export class UpsertChapterDialog {
  private readonly dialogRef: MatDialogRef<UpsertChapterDialog, ChapterRequest> = inject(MatDialogRef<UpsertChapterDialog, ChapterRequest>);
  protected readonly data = inject<UpsertChapterDialogData>(MAT_DIALOG_DATA);
  private chapterData = signal<ChapterFormModel>({
    title: this.data.chapter?.title ?? ''
  })

  chapterForm = form(this.chapterData, (schemaPath) => {
    required(schemaPath.title, {message: 'Bitte gib einen Kapiteltitel ein.'})
    pattern(schemaPath.title, /\S/, {message: 'Bitte gib einen Kapiteltitel ein.'})
    maxLength(schemaPath.title, 200, {message: 'Der Titel darf höchstens 200 Zeichen lang sein.'})
  })

  protected save(): void {
    if (this.chapterForm().invalid()) {
      this.chapterForm().markAsTouched();
      return;
    }
    
    this.dialogRef.close({
      markdownContent: '',
      title: this.chapterForm.title().value()
    })
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
