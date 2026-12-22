import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import type { Project } from '@app/core/models';
import { DialogActions, DialogError } from '@app/shared';

type ProjectFormModel = {
  projectName: string;
  description: string;
  genre: string;
};

@Component({
  selector: 'app-create-project-dialog',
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
    DialogError,
    FormField,
  ],
  templateUrl: './upsert-project-dialog.html',
})
export class UpsertProjectDialog {
  private readonly dialogRef: MatDialogRef<UpsertProjectDialog, Project> = inject(MatDialogRef<UpsertProjectDialog, Project>);
  protected readonly project = inject<Project | null>(MAT_DIALOG_DATA, { optional: true });
  private readonly formModel = signal<ProjectFormModel>({
    projectName: this.project?.name ?? '',
    description: this.project?.description ?? '',
    genre: this.project?.genre ?? '',
  });

  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  projectForm = form<ProjectFormModel>(this.formModel, (schemaPath) => {
    (required(schemaPath.projectName, { message: 'Bitte gib einen Projektnamen ein.' }),
      maxLength(schemaPath.projectName, 200, {
        message: 'Der Name darf höchstens 200 Zeichen lang sein.',
      }),
      maxLength(schemaPath.description, 4000, {
        message: 'Die Beschreibung darf höchstens 4000 Zeichen lang sein.',
      }),
      maxLength(schemaPath.genre, 100, {
        message: 'Das Genre darf höchstens 100 Zeichen lang sein.',
      }));
  });

  protected get isEditing(): boolean {
    return this.project != null;
  }

  protected save(): void {
    if (this.projectForm().invalid() || this.isSaving()) {
      this.projectForm().markAsTouched();
      return;
    }
    this.error.set(null);

    this.dialogRef.close({
      id: this.project?.id ?? '',
      createdAt: this.project?.createdAt ?? '',
      lastEditedAt: this.project?.lastEditedAt ?? '',
      name: this.projectForm().value().projectName,
      description: this.projectForm().value().description,
      genre: this.projectForm().value().genre
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
