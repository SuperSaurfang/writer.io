import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { DialogActions } from '@app/shared';
import { form, maxLength, pattern, required, FormField } from '@angular/forms/signals';

type CharacterRequestFormModel = {
  firstName: string,
  lastName: string,
  nickname: string,
  role: string
}

@Component({
  selector: 'app-create-character-dialog',
  imports: [
    MatDialogContent,
    MatDialogTitle,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    DialogActions,
    FormField
],
  templateUrl: './create-character-dialog.html',
})
export class CreateCharacterDialog {
  private readonly dialogRef: MatDialogRef<CreateCharacterDialog, CharacterRequestFormModel> = inject(MatDialogRef<CreateCharacterDialog, CharacterRequestFormModel>);
  private readonly charachterRequestFormModel = signal<CharacterRequestFormModel>({
    firstName: '',
    lastName: '',
    nickname: '',
    role: ''
  });

  public characterRequestForm = form(this.charachterRequestFormModel, (schemaPath) => {
    required(schemaPath.firstName, { message: 'Bitte gib einen Vornamen ein.' }),
    pattern(schemaPath.firstName, /\S/, {message: 'Bitte gib einen Vornamen ein.'}),
    maxLength(schemaPath.firstName, 100, {message: 'Der Vorname darf höchstens 100 Zeichen lang sein.'})
    maxLength(schemaPath.lastName, 100, {message: 'Der Nachname darf höchstens 100 Zeichen lang sein.'})
    maxLength(schemaPath.nickname, 100, {message: 'Der Spitzname darf höchstens 100 Zeichen lang sein.'})
    maxLength(schemaPath.role, 200, {message: 'Die Rolle darf höchstens 200 Zeichen lang sein.'})
  })

  protected save(): void {
    if (this.characterRequestForm().invalid()) {
      this.characterRequestForm().markAsTouched();
      return;
    }

    this.dialogRef.close(this.charachterRequestFormModel());
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
