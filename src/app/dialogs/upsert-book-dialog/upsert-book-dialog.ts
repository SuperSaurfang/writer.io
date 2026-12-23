import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import type { Book, BookRequest } from '@app/core/models';
import { DialogActions, DialogError } from '@app/shared';
import { form, maxLength, pattern, required, FormField } from '@angular/forms/signals';

export interface UpsertBookDialogData {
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
  templateUrl: './upsert-book-dialog.html',
  styleUrl: './upsert-book-dialog.scss',
})
export class UpsertBookDialog {
  private readonly dialogRef: MatDialogRef<UpsertBookDialog, BookRequest>  = inject(MatDialogRef<UpsertBookDialog, BookRequest>);
  protected readonly data = inject<UpsertBookDialogData>(MAT_DIALOG_DATA);
  private bookFormModel = signal<BookRequest>({
    title: this.data.book?.title ?? '',
    coverImage: this.data.book?.coverImage ?? '',
    description: this.data.book?.description ?? ''
  });
  protected readonly error = signal<string | null>(null);
  bookForm = form(this.bookFormModel, (schemaPath) => {
    required(schemaPath.title, {message: 'Bitte gib einen Buchtitel ein'})
    pattern(schemaPath.title, /\S/, {message: 'Bitte gib einen Buchtitel ein'})
    maxLength(schemaPath.title, 200, {message: 'Der Titel darf höchstens 200 Zeichen lang sein.'})
    maxLength(schemaPath.description, 4000, {message: 'Die Beschreibung darf höchstens 4000 Zeichen lang sein.'})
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
    if (this.bookForm().invalid()) {
      this.bookForm().markAsTouched();
      return;
    }
    this.dialogRef.close(this.bookForm().value())
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
