import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterLink } from '@angular/router';
import {
  BooksService,
  ProjectsService,
  ProjectSessionService,
  SideBarToggleService,
} from '@app/core/services';
import type { Book, Project } from '@app/core/models';
import { ConfirmDeleteDialog } from '@app/shared';
import type { ConfirmDeleteDialogData } from '@app/shared';
import { CreateProjectDialog } from './create-project-dialog';
import { CreateBookDialog } from '@app/features/left-side-bar/book-overview/dialogs/create-book-dialog';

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
    MatExpansionModule,
    RouterLink,
  ],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects implements OnInit {
  private readonly projectsService = inject(ProjectsService);
  private readonly booksService = inject(BooksService);
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private readonly projectSession = inject(ProjectSessionService);
  private readonly dialog = inject(MatDialog);

  protected readonly projects = signal<readonly Project[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly isDeleting = signal(false);
  protected readonly booksByProject = signal<Record<string, readonly Book[]>>({});
  protected readonly loadingBooks = signal<ReadonlySet<string>>(new Set());

  protected books(projectId: string): readonly Book[] {
    return this.booksByProject()[projectId] ?? [];
  }

  protected isLoadingBooks(projectId: string): boolean {
    return this.loadingBooks().has(projectId);
  }

  protected loadBooks(projectId: string): void {
    if (this.booksByProject()[projectId] || this.isLoadingBooks(projectId)) {
      return;
    }

    this.loadingBooks.update((ids) => new Set(ids).add(projectId));
    this.booksService.getAll(projectId).subscribe({
      next: (books) => {
        this.booksByProject.update((state) => ({ ...state, [projectId]: books }));
        this.loadingBooks.update((ids) => {
          const next = new Set(ids);
          next.delete(projectId);
          return next;
        });
      },
      error: (error: unknown) => {
        console.error('Bücher konnten nicht geladen werden.', error);
        this.loadingBooks.update((ids) => {
          const next = new Set(ids);
          next.delete(projectId);
          return next;
        });
      },
    });
  }

  protected openCreateBookDialog(project: Project): void {
    this.dialog
      .open<CreateBookDialog, { projectId: string; projectName: string }, Book>(CreateBookDialog, {
        data: { projectId: project.id, projectName: project.name },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((book) => {
        if (book) {
          this.booksByProject.update((state) => ({
            ...state,
            [project.id]: [...(state[project.id] ?? []), book],
          }));
        }
      });
  }

  protected openEditBookDialog(project: Project, book: Book): void {
    this.dialog
      .open<
        CreateBookDialog,
        { projectId: string; projectName: string; book: Book },
        Book
      >(CreateBookDialog, {
        data: { projectId: project.id, projectName: project.name, book },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((updatedBook) => {
        if (updatedBook) {
          this.booksByProject.update((state) => ({
            ...state,
            [project.id]: (state[project.id] ?? []).map((item) =>
              item.id === updatedBook.id ? updatedBook : item,
            ),
          }));
        }
      });
  }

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
