import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { BookRequest } from '@app/core/models';
import { ProjectContextService } from '@app/core/services';
import { UpsertBookDialog } from '@app/dialogs';

@Component({
  selector: 'app-book-selector',
  templateUrl: './book-selector.component.html',
  styleUrls: ['./book-selector.component.scss'],
  imports: [MatIcon, MatMenu, MatMenuItem, MatMenuTrigger, MatDivider, MatIconButton],
})
export class BookSelectorComponent {
  private projectContextService = inject(ProjectContextService);
  private dialog = inject(MatDialog);

  books = this.projectContextService.book.list;
  current = this.projectContextService.book.current;

  selectBook(bookId: string) {
    this.projectContextService.book.select(bookId);
  }

  openCreateBookDialog() {
    const project = this.projectContextService.currentProject();
    if (!project) {
      return;
    }

    this.dialog
      .open<UpsertBookDialog, { projectId: string; projectName: string }, BookRequest>(
        UpsertBookDialog,
        {
          data: { projectId: project.id, projectName: project.name },
          width: '560px',
          maxWidth: 'calc(100vw - 32px)',
        },
      )
      .afterClosed()
      .subscribe((book) => {
        if (book) {
          this.projectContextService.book.create(book);
        }
      });
  }
}
