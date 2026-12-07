import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatOption, MatSelect, MatSelectTrigger } from '@angular/material/select';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import type { Book } from '@app/core/services';
import { BookExportsService } from '@app/core/services';
import type { BookExportFormat, BookExportRequest } from '@app/core/services';

export interface BookExportDialogData {
  projectId: string;
  book: Book;
}

@Component({
  selector: 'app-book-export-dialog',
  imports: [
    MatButton,
    MatCheckbox,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatFormField,
    MatLabel,
    MatOption,
    MatProgressBar,
    MatRadioButton,
    MatRadioGroup,
    MatSelect,
    MatSelectTrigger,
  ],
  templateUrl: './book-export-dialog.html',
  styleUrl: './book-export-dialog.scss',
})
export class BookExportDialog {
  private readonly exportsService = inject(BookExportsService);
  private readonly dialogRef = inject(MatDialogRef<BookExportDialog>);
  protected readonly data = inject<BookExportDialogData>(MAT_DIALOG_DATA);
  protected readonly format = signal<BookExportFormat>('pdf');
  protected readonly selectedIds = signal<ReadonlySet<string>>(
    new Set(this.data.book.chapters.map((chapter) => chapter.id)),
  );
  protected readonly selectedChapterIds = computed(() =>
    this.data.book.chapters
      .filter((chapter) => this.selectedIds().has(chapter.id))
      .map((chapter) => chapter.id),
  );
  protected readonly selectedCount = computed(() => this.selectedIds().size);
  protected readonly isExporting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly fileName = signal(this.data.book.title);
  protected readonly titlePage = signal(false);
  protected readonly includeTableOfContents = signal(true);
  protected readonly chapterStartOnNewPage = signal(true);

  protected selectAll(): void {
    this.selectedIds.set(new Set(this.data.book.chapters.map((chapter) => chapter.id)));
  }

  protected updateSelection(chapterIds: readonly string[]): void {
    this.selectedIds.set(new Set(chapterIds));
  }

  protected invertSelection(): void {
    const selected = this.selectedIds();
    this.selectedIds.set(
      new Set(
        this.data.book.chapters
          .filter((chapter) => !selected.has(chapter.id))
          .map((chapter) => chapter.id),
      ),
    );
  }

  protected updateFileName(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.fileName.set(event.target.value);
    }
  }

  protected exportBook(): void {
    if (this.isExporting() || this.selectedCount() === 0) {
      return;
    }

    const request: BookExportRequest = {
      format: this.format(),
      chapterIds: this.data.book.chapters
        .filter((chapter) => this.selectedIds().has(chapter.id))
        .map((chapter) => chapter.id),
      options: {
        titlePage: this.titlePage(),
        includeTableOfContents: this.includeTableOfContents(),
        chapterStartOnNewPage: this.chapterStartOnNewPage(),
      },
      fileName: this.fileName().trim(),
    };

    this.isExporting.set(true);
    this.error.set(null);
    this.exportsService.export(this.data.projectId, this.data.book.id, request).subscribe({
      next: (response) => {
        if (!response.body) {
          this.isExporting.set(false);
          this.error.set('Der Export hat keine Datei zurückgegeben.');
          return;
        }

        this.download(
          response.body,
          this.getDownloadName(response.headers.get('content-disposition')),
        );
        this.dialogRef.close();
      },
      error: (error: unknown) => {
        console.error('Buch konnte nicht exportiert werden.', error);
        this.isExporting.set(false);
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 400
            ? 'Die Kapitelauswahl ist ungültig. Bitte aktualisiere die Übersicht und versuche es erneut.'
            : 'Das Buch konnte nicht exportiert werden. Bitte versuche es erneut.',
        );
      },
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }

  private getDownloadName(contentDisposition: string | null): string {
    const encodedName = contentDisposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
    if (encodedName) {
      return decodeURIComponent(encodedName);
    }

    const plainName = contentDisposition?.match(/filename="?([^";]+)"?/i)?.[1];
    return plainName ?? `${this.fileName().trim() || 'Buch'}.${this.format()}`;
  }

  private download(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url));
  }
}
