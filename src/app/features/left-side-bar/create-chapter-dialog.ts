import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ChaptersService } from '@app/core/services';
import type { Chapter } from '@app/core/services';

export interface CreateChapterDialogData {
  projectId: string;
  bookId: string;
  bookTitle: string;
}

@Component({
  selector: 'app-create-chapter-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
  ],
  templateUrl: './create-chapter-dialog.html',
  styleUrl: './create-chapter-dialog.scss',
})
export class CreateChapterDialog {
  private readonly formBuilder = inject(FormBuilder);
  private readonly chaptersService = inject(ChaptersService);
  private readonly dialogRef = inject(MatDialogRef<CreateChapterDialog, Chapter>);

  protected readonly data = inject<CreateChapterDialogData>(MAT_DIALOG_DATA);
  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)]],
  });

  protected save(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.error.set(null);
    this.chaptersService
      .create(this.data.projectId, this.data.bookId, {
        title: this.form.controls.title.value.trim(),
        markdownContent: '',
      })
      .subscribe({
        next: (chapter) => this.dialogRef.close(chapter),
        error: (error: unknown) => {
          console.error('Kapitel konnte nicht erstellt werden.', error);
          this.isSaving.set(false);
          this.error.set('Das Kapitel konnte nicht erstellt werden. Bitte versuche es erneut.');
        },
      });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
