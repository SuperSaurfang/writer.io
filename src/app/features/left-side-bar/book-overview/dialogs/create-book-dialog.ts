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
import { BooksService } from '@app/core/services';
import type { Book, BookRequest } from '@app/core/services';

export interface CreateBookDialogData {
  projectId: string;
  projectName: string;
  book?: Book;
}

@Component({
  selector: 'app-create-book-dialog',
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
  templateUrl: './create-book-dialog.html',
  styleUrl: './create-book-dialog.scss',
})
export class CreateBookDialog {
  private readonly formBuilder = inject(FormBuilder);
  private readonly booksService = inject(BooksService);
  private readonly dialogRef = inject(MatDialogRef<CreateBookDialog, Book>);

  protected readonly data = inject<CreateBookDialogData>(MAT_DIALOG_DATA);
  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    title: [
      this.data.book?.title ?? '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)],
    ],
    description: [this.data.book?.description ?? '', Validators.maxLength(4000)],
  });

  protected save(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.error.set(null);

    const values = this.form.getRawValue();
    const request: BookRequest = {
      title: values.title.trim(),
      description: values.description.trim() || null,
    };

    const saveBook = this.data.book
      ? this.booksService.update(this.data.projectId, this.data.book.id, request)
      : this.booksService.create(this.data.projectId, request);

    saveBook.subscribe({
      next: (book) => this.dialogRef.close(book),
      error: (error: unknown) => {
        console.error('Buch konnte nicht gespeichert werden.', error);
        this.isSaving.set(false);
        this.error.set('Das Buch konnte nicht gespeichert werden. Bitte versuche es erneut.');
      },
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
