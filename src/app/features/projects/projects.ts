import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterLink } from '@angular/router';
import {
  BooksService,
  ProjectSessionService,
  SideBarToggleService,
  ProjectManagerService,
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
  private readonly projectManagerService = inject(ProjectManagerService);
  private readonly booksService = inject(BooksService);
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private readonly projectSession = inject(ProjectSessionService);
  private readonly dialog = inject(MatDialog);

  protected readonly projects = computed(() => this.projectManagerService.projects());
  protected readonly isLoading = signal(false);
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
    this.projectManagerService.setProject(project);
  }

  ngOnInit(): void {
    this.sideBarToggleService.closeSideBar('left');
    this.sideBarToggleService.closeSideBar('right');
  }

  protected openCreateDialog(): void {
    this.dialog
      .open<CreateProjectDialog, void, Project>(CreateProjectDialog, {
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((newProject) => {
        if (newProject) {
          this.projectManagerService.upsertProject(newProject);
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
          this.projectManagerService.upsertProject(updatedProject);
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
        this.projectManagerService.deleteProject(project.id);
      });
  }
}
