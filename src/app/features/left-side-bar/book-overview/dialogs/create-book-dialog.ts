import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { BooksService } from '@app/core/services';
import type { Book, BookRequest } from '@app/core/models';
import { DialogActions, DialogError } from '@app/shared';

export interface CreateBookDialogData {
  projectId: string;
  projectName: string;
  book?: Book;
}

@Component({
  selector: 'app-create-book-dialog',
  imports: [
    MatDialogContent,
    MatDialogTitle,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    MatButton,
    ReactiveFormsModule,
    DialogActions,
    DialogError,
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
  protected readonly coverImage = signal(this.data.book?.coverImage ?? null);
  protected readonly form = this.formBuilder.nonNullable.group({
    title: [
      this.data.book?.title ?? '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)],
    ],
    description: [this.data.book?.description ?? '', Validators.maxLength(4000)],
    coverImage: [this.data.book?.coverImage ?? ''],
  });

  protected selectCover(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.files?.length) {
      return;
    }

    const file = input.files[0];
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      this.error.set('Bitte wähle ein Bild mit höchstens 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const coverImage = typeof reader.result === 'string' ? reader.result : null;
      this.coverImage.set(coverImage);
      this.form.controls.coverImage.setValue(coverImage ?? '');
    };
    reader.readAsDataURL(file);
  }

  protected removeCover(): void {
    this.coverImage.set(null);
    this.form.controls.coverImage.setValue('');
  }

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
      coverImage: values.coverImage.trim() || null,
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
