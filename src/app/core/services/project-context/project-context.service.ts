import { computed, inject, Injectable, signal } from '@angular/core';
import { BookManager, ChapterManager, ProjectContextService } from './project-context-service';
import { BooksService, ChaptersService, ProjectManagerService } from '@app/core/services';
import { BookRequest, ChapterRequest, ChapterSummary } from '@app/core/models';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';

@Injectable()
export class ProjectContextServiceImpl extends ProjectContextService {
  private projectManager = inject(ProjectManagerService);
  private bookService = inject(BooksService);
  private chapterService = inject(ChaptersService);

  private readonly _selectedBookId = signal<string | null>(null);
  private readonly _selectedChapterId = signal<string | null>(null);

  private readonly booksResource = rxResource({
    params: () => this.currentProject()?.id,
    stream: ({ params: projectId }) => (projectId ? this.bookService.getAll(projectId) : of([])),
  });

  private readonly currentChapterResource = rxResource({
    params: () => {
      const projectId = this.currentProject()?.id;
      const summary = this.book.current()?.chapters.find((c) => c.id === this._selectedChapterId());
      return projectId && summary
        ? { projectId, bookId: summary.bookId, chapterId: summary.id }
        : undefined;
    },
    stream: ({ params }) =>
      params
        ? this.chapterService.getById(params.projectId, params.bookId, params.chapterId)
        : of(null),
  });

  private readonly _chapterActions: ChapterManager = {
    isLoading: this.booksResource.isLoading,
    current: computed(() => this.currentChapterResource.value() ?? null),

    select: (chapterId) => {
      this._selectedChapterId.set(chapterId);
    },

    create: (request: ChapterRequest) => {
      const { projectId, bookId } = this.getIds();
      if (!projectId || !bookId) return;

      this.chapterService.create(projectId, bookId, request).subscribe((chapter) => {
        this.booksResource.update((books) =>
          (books ?? []).map((b) =>
            b.id === bookId ? { ...b, chapters: [...b.chapters, chapter] } : b,
          ),
        );
        this._selectedChapterId.set(chapter.id);
        this.currentChapterResource.set(chapter);
      });
    },

    update: (chapterId: string, request: ChapterRequest) => {
      const { projectId, bookId } = this.getIds();
      if (!projectId || !bookId) return;

      this.chapterService.update(projectId, bookId, chapterId, request).subscribe((chapter) => {
        this.booksResource.update((books) =>
          (books ?? []).map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  chapters: b.chapters.map((c) => (c.id === chapterId ? chapter : c)),
                }
              : b,
          ),
        );

        this._selectedChapterId.set(chapter.id);
        this.currentChapterResource.set(chapter);
      });
    },

    delete: (chapterId: string) => {
      const { projectId, bookId } = this.getIds();
      if (!projectId || !bookId) return;

      this.chapterService.delete(projectId, bookId, chapterId).subscribe(() => {
        this.booksResource.update((books) =>
          (books ?? []).map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  chapters: b.chapters.filter((c) => c.id !== chapterId),
                }
              : b,
          ),
        );
        if (this._selectedChapterId() === chapterId) {
          this._selectedChapterId.set(null);
        }
        this.currentChapterResource.set(null);
      });
    },

    reorder: (chapterIds: readonly string[]) => {
      const { projectId, bookId } = this.getIds();
      if (!projectId || !bookId) return;

      this.booksResource.update((books) =>
        (books ?? []).map((b) => {
          if (b.id !== bookId) return b;

          const sortedChapters = chapterIds
            .map((id) => b.chapters.find((c) => c.id === id))
            .filter((c): c is ChapterSummary => c !== undefined);

          return { ...b, chapters: sortedChapters };
        }),
      );

      this.chapterService.reorder(projectId, bookId, chapterIds).subscribe(() => {});
    },
  };

  private getIds() {
    const projectId = this.currentProject()?.id;
    const bookId = this.book.current()?.id;
    return { projectId, bookId };
  }

  private readonly _bookActions: BookManager = {
    list: computed(() => this.booksResource.value() ?? []),
    isLoading: this.booksResource.isLoading,
    current: computed(() => {
      const books = this.booksResource.value() ?? [];
      return books.find((b) => b.id === this._selectedBookId()) ?? books[0] ?? null;
    }),

    chapter: this._chapterActions,

    select: (bookId: string) => {
      this._selectedBookId.set(bookId);
      this._selectedChapterId.set(null);
    },

    create: (request: BookRequest) => {
      const projectId = this.currentProject()?.id;
      if (!projectId) return;

      this.bookService.create(projectId, request).subscribe((newBook) => {
        this.booksResource.update((list) => [...(list ?? []), newBook]);
      });
    },

    update: (bookId: string, request: BookRequest) => {
      this.bookService.update(this.currentProject()?.id!, bookId, request).subscribe((updated) => {
        this.booksResource.update((list) =>
          (list ?? []).map((b) => (b.id === bookId ? updated : b)),
        );
      });
    },

    delete: (bookId: string) => {
      this.bookService.delete(this.currentProject()?.id!, bookId).subscribe(() => {
        this.booksResource.update((list) => (list ?? []).filter((b) => b.id !== bookId));
      });
    },
  };

  override currentProject = computed(() => this.projectManager.currentProject());

  override get book(): BookManager {
    return this._bookActions;
  }
}
