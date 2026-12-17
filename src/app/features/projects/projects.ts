import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButton, MatIconButton, MatMiniFabButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import {
  ProjectsService,
  ProjectSessionService,
  SideBarToggleService,
} from '@app/core/services';
import type { Project } from '@app/core/models';
import { ConfirmDeleteDialog } from '@app/shared';
import type { ConfirmDeleteDialogData } from '@app/shared';
import { CreateProjectDialog } from './create-project-dialog';

@Component({
  selector: 'app-projects',
  imports: [
    DatePipe,
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    MatMiniFabButton,
    MatProgressBar,
    MatCardHeader,
    MatCardTitle,
    RouterLink,
  ],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects implements OnInit {
  private readonly projectsService = inject(ProjectsService);
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private readonly projectSession = inject(ProjectSessionService);
  private readonly dialog = inject(MatDialog);

  protected readonly projects = signal<readonly Project[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly isDeleting = signal(false);

  protected openProject(project: Project): void {
    this.projectSession.activateProject(project.id);
  }

  ngOnInit(): void {
    this.sideBarToggleService.setSideBarOpen('left', false);
    this.sideBarToggleService.setSideBarOpen('right', false);
    this.loadProjects();
  }

  protected loadProjects(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.actionError.set(null);

    this.projectsService.getAll().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        console.error('Projekte konnten nicht geladen werden.', error);
        this.error.set('Deine Projekte konnten nicht geladen werden. Bitte versuche es erneut.');
        this.isLoading.set(false);
      },
    });
  }

  protected openCreateDialog(): void {
    this.dialog
      .open<CreateProjectDialog, void, Project>(CreateProjectDialog, {
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((project) => {
        if (project) {
          this.projects.update((projects) => [project, ...projects]);
        }
      });
  }

  protected openEditDialog(project: Project): void {
    this.dialog
      .open<CreateProjectDialog, Project, Project>(CreateProjectDialog, {
        data: project,
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((updatedProject) => {
        if (updatedProject) {
          this.projects.update((projects) =>
            projects.map((item) => (item.id === updatedProject.id ? updatedProject : item)),
          );
        }
      });
  }

  protected deleteProject(project: Project): void {
    if (this.isDeleting()) {
      return;
    }

    this.actionError.set(null);
    this.dialog
      .open<ConfirmDeleteDialog, ConfirmDeleteDialogData, boolean>(ConfirmDeleteDialog, {
        data: { itemType: 'Projekt', itemName: project.name },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true || this.isDeleting()) {
          return;
        }

        this.isDeleting.set(true);
        this.projectsService.deleteProject(project.id).subscribe({
          next: () => {
            this.projects.update((projects) => projects.filter((item) => item.id !== project.id));
            this.isDeleting.set(false);
          },
          error: (error: unknown) => {
            console.error('Projekt konnte nicht gelöscht werden.', error);
            this.actionError.set(
              'Das Projekt konnte nicht gelöscht werden. Bitte versuche es erneut.',
            );
            this.isDeleting.set(false);
          },
        });
      });
  }
}
