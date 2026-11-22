import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ProjectsService } from '@app/core/services';
import type { CreateProjectRequest, Project } from '@app/core/services';

@Component({
  selector: 'app-create-project-dialog',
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
  templateUrl: './create-project-dialog.html',
  styleUrl: './create-project-dialog.scss',
})
export class CreateProjectDialog {
  private readonly formBuilder = inject(FormBuilder);
  private readonly projectsService = inject(ProjectsService);
  private readonly dialogRef = inject(MatDialogRef<CreateProjectDialog, Project>);

  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)]],
    description: ['', Validators.maxLength(4000)],
    genre: ['', Validators.maxLength(100)],
  });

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

    this.projectsService.create(request).subscribe({
      next: (project) => this.dialogRef.close(project),
      error: (error: unknown) => {
        console.error('Projekt konnte nicht erstellt werden.', error);
        this.isSaving.set(false);
        this.error.set('Das Projekt konnte nicht erstellt werden. Bitte versuche es erneut.');
      },
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
