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
import { form, maxLength, pattern, required, FormField } from '@angular/forms/signals';

export interface BookFormModel {
  title: string;
  description: string;
  coverImage: string;
}

export interface DialogData {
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
    FormField
],
  templateUrl: './create-book-dialog.html',
  styleUrl: './create-book-dialog.scss',
})
export class CreateBookDialog {
  private readonly dialogRef: MatDialogRef<CreateBookDialog, Book>  = inject(MatDialogRef<CreateBookDialog, Book>);
  protected readonly data = inject<DialogData>(MAT_DIALOG_DATA);
  private bookFormModel = signal<BookFormModel>({
    title: this.data.book?.title ?? '',
    coverImage: this.data.book?.coverImage ?? '',
    description: this.data.book?.description ?? ''
  });
  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  bookForm = form(this.bookFormModel, (schemaPath) => {
    required(schemaPath.title, {message: ''})
    pattern(schemaPath.title, /\S/, {message: ''})
    maxLength(schemaPath.title, 200, {message: ''})
    maxLength(schemaPath.description, 4000, {message: ''})
  })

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
      this.bookForm.coverImage().value.set(coverImage ?? '');
    };
    reader.readAsDataURL(file);
  }

  protected removeCover(): void {
    this.bookForm.coverImage().value.set('');
  }

  protected save(): void {
    if (this.bookForm().invalid() || this.isSaving()) {
      this.bookForm().markAsTouched();
      return;
    }
    this.dialogRef.close({
      id: this.data.book?.id ?? '',
      projectId: this.data.book?.projectId ?? '',
      chapters: this.data.book?.chapters ?? [],
      createdAt: this.data.book?.createdAt ?? '',
      lastEditedAt: this.data.book?.lastEditedAt ?? '',
      title: this.bookForm().value().title,
      description: this.bookForm().value().description,
      coverImage: this.bookForm().value().coverImage
    })
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
