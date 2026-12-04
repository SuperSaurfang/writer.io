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
import { CharactersService } from '@app/core/services';
import type { Character, CreateCharacterRequest } from '@app/core/services';

export interface CreateCharacterDialogData {
  projectId: string;
}

@Component({
  selector: 'app-create-character-dialog',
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
  templateUrl: './create-character-dialog.html',
  styleUrl: './create-character-dialog.scss',
})
export class CreateCharacterDialog {
  private readonly formBuilder = inject(FormBuilder);
  private readonly charactersService = inject(CharactersService);
  private readonly dialogRef = inject(MatDialogRef<CreateCharacterDialog, Character>);

  protected readonly data = inject<CreateCharacterDialogData>(MAT_DIALOG_DATA);
  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    firstName: [
      '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    ],
    lastName: ['', Validators.maxLength(100)],
    nickname: ['', Validators.maxLength(100)],
    role: ['', Validators.maxLength(200)],
  });

  protected save(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.error.set(null);
    const values = this.form.getRawValue();
    const request: CreateCharacterRequest = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim() || null,
      nickname: values.nickname.trim() || null,
      age: null,
      gender: null,
      appearance: null,
      role: values.role.trim() || null,
      summary: null,
      motivation: null,
      goals: null,
      dreams: null,
      biography: null,
      customFields: { fields: [] },
    };

    this.charactersService.create(this.data.projectId, request).subscribe({
      next: (character) => this.dialogRef.close(character),
      error: (error: unknown) => {
        console.error('Charakter konnte nicht erstellt werden.', error);
        this.isSaving.set(false);
        this.error.set('Der Charakter konnte nicht erstellt werden. Bitte versuche es erneut.');
      },
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
