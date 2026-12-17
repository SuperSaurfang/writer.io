import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ProjectsService } from '@app/core/services';
import type { CreateProjectRequest, Project } from '@app/core/models';
import { DialogActions, DialogError } from '@app/shared';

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
  ],
  templateUrl: './create-project-dialog.html',
})
export class CreateProjectDialog {
  private readonly formBuilder = inject(FormBuilder);
  private readonly projectsService = inject(ProjectsService);
  private readonly dialogRef = inject(MatDialogRef<CreateProjectDialog, Project>);
  protected readonly project = inject<Project | null>(MAT_DIALOG_DATA, { optional: true });

  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    name: [this.project?.name ?? '', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)]],
    description: [this.project?.description ?? '', Validators.maxLength(4000)],
    genre: [this.project?.genre ?? '', Validators.maxLength(100)],
  });

  protected get isEditing(): boolean {
    return this.project != null;
  }

  protected save(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.error.set(null);

    const values = this.form.getRawValue();
    const request: CreateProjectRequest = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      genre: values.genre.trim() || null,
    };

    const result = this.isEditing
      ? this.projectsService.update(this.project!.id, request)
      : this.projectsService.create(request);

    result.subscribe({
      next: (project) => this.dialogRef.close(project),
      error: (error: unknown) => {
        console.error(this.isEditing ? 'Projekt konnte nicht aktualisiert werden.' : 'Projekt konnte nicht erstellt werden.', error);
        this.isSaving.set(false);
        this.error.set(
          this.isEditing
            ? 'Das Projekt konnte nicht aktualisiert werden. Bitte versuche es erneut.'
            : 'Das Projekt konnte nicht erstellt werden. Bitte versuche es erneut.',
        );
      },
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
