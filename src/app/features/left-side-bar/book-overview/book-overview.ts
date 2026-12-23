import { Component, inject } from '@angular/core';
import { CdkDrag, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import type { CdkDragDrop } from '@angular/cdk/drag-drop';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { Router } from '@angular/router';
import { ProjectContextService } from '@app/core/services';
import type { BookRequest, ChapterRequest, ChapterSummary } from '@app/core/models';
import { ConfirmDeleteDialog, SideBarHeaderComponent } from '@app/shared';
import type { ConfirmDeleteDialogData } from '@app/shared';
import {
  UpsertBookDialog,
  UpsertChapterDialog,
  BookExportDialog,
  UpsertChapterDialogData as UpsertChapterDialogData,
  BookExportDialogData,
  UpsertBookDialogData,
} from '@app/dialogs';
import { MatListItem, MatNavList } from '@angular/material/list';

@Component({
  selector: 'app-book-overview',
  imports: [
    CdkDrag,
    CdkDropList,
    MatIcon,
    MatIconButton,
    MatMenu,
    MatMenuTrigger,
    MatMenuContent,
    MatMenuItem,
    MatNavList,
    MatListItem,
    SideBarHeaderComponent,
  ],
  templateUrl: './book-overview.html',
  styleUrl: './book-overview.scss',
})
export class BookOverview {
  private readonly router = inject(Router);
  readonly ctx = inject(ProjectContextService);
  private readonly dialog = inject(MatDialog);

protected selectChapter(chapterId: string): void {
  this.ctx.book.chapter.select(chapterId);
  void this.router.navigate(['/app/write']);
}

  protected openCreateBookDialog(): void {
    const project = this.ctx.currentProject();
    if (!project) {
      return;
    }

    this.dialog
      .open<UpsertBookDialog, UpsertBookDialogData, BookRequest>(UpsertBookDialog, {
        data: { projectName: project.name },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((book) => {
        if (book) {
          this.ctx.book.create(book);
        }
      });
  }

  protected openEditBookDialog(): void {
    const project = this.ctx.currentProject();
    const book = this.ctx.book.current();
    if (!project || !book) {
      return;
    }

    this.dialog
      .open<UpsertBookDialog, UpsertBookDialogData, BookRequest>(UpsertBookDialog, {
        data: { projectName: project.name, book },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((updatedBook) => {
        if (updatedBook) {
          this.ctx.book.update(book.id, updatedBook);
        }
      });
  }

  protected openCreateChapterDialog(): void {
    const project = this.ctx.currentProject();
    const book = this.ctx.book.current();
    if (!project || !book) {
      return;
    }

    this.dialog
      .open<UpsertChapterDialog, UpsertChapterDialogData, ChapterRequest>(UpsertChapterDialog, {
        data: { projectId: project.id, bookId: book.id, bookTitle: book.title },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((chapter) => {
        if (!chapter) {
          return;
        }
        this.ctx.book.chapter.create(chapter);
      });
  }

  protected openExportDialog(): void {
    const project = this.ctx.currentProject();
    const book = this.ctx.book.current();
    if (!project || !book) {
      return;
    }

    this.dialog.open<BookExportDialog, BookExportDialogData>(BookExportDialog, {
      data: { projectId: project.id, book },
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
    });
  }

  protected openEditChapterTitleDialog(chapter: ChapterSummary): void {
    const project = this.ctx.currentProject();
    const book = this.ctx.book.current();
    if (!project || !book) {
      return;
    }

    this.dialog
      .open<UpsertChapterDialog, UpsertChapterDialogData, ChapterRequest>(UpsertChapterDialog, {
        data: {
          projectId: project.id,
          bookId: book.id,
          bookTitle: book.title,
          chapter: { id: chapter.id, title: chapter.title },
        },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((updatedChapter) => {
        if (updatedChapter) {
          this.ctx.book.chapter.update(chapter.id, updatedChapter);
        }
      });
  }

  protected deleteChapter(chapter: ChapterSummary): void {
    const projectId = this.ctx.currentProject();
    const book = this.ctx.book.current();
    if (!projectId || !book) {
      return;
    }

    this.dialog
      .open<ConfirmDeleteDialog, ConfirmDeleteDialogData, boolean>(ConfirmDeleteDialog, {
        data: { itemType: 'Kapitel', itemName: chapter.title },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true) {
          return;
        }

        this.ctx.book.chapter.delete(chapter.id);
      });
  }

  onDrop(event: CdkDragDrop<ChapterSummary[]>) {
    if (event.previousIndex === event.currentIndex) return;

    const chapters = [...(this.ctx.book.current()?.chapters ?? [])];
    moveItemInArray(chapters, event.previousIndex, event.currentIndex);

    this.ctx.book.chapter.reorder(chapters.map((c) => c.id));
  }

  protected deleteBook(): void {
    const projectId = this.ctx.currentProject();
    const book = this.ctx.book.current();
    if (!projectId || !book) {
      return;
    }

    this.dialog
      .open<ConfirmDeleteDialog, ConfirmDeleteDialogData, boolean>(ConfirmDeleteDialog, {
        data: { itemType: 'Buch', itemName: book.title },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true) {
          return;
        }

        this.ctx.book.delete(book.id);
      });
  }
}
