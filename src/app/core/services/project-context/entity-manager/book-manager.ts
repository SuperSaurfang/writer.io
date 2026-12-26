import { Book, BookRequest } from '@app/core/models';
import { ChapterManager, createChapterManager } from './chapter-manager';
import { EntityListManager, ManagerDeps } from './entity-manager';
import { computed, inject, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { BooksService } from '@app/core/services';

export type BookManager = EntityListManager<Book, BookRequest> & {
  readonly chapter: ChapterManager;
};

type BookManagerDeps = ManagerDeps;

export function createBookManager(deps: BookManagerDeps): BookManager {
  const bookService = inject(BooksService);
  const { currentProject } = deps;
  const selectedBookId = linkedSignal<readonly Book[] | undefined, string | null>({
    source: () => (booksResource.hasValue() ? booksResource.value() : undefined),
    computation: (books, previous) => {
      if (!books || books.length === 0) {
        return null;
      }

      // Falls bereits ein Buch gewählt ist und dieses noch in der Liste existiert (z. B. nach Update), beibehalten!
      if (previous && books.some((b) => b.id === previous.value)) {
        return previous.value;
      }

      // Ansonsten automatisch das erste Buch auswählen
      return books[0].id;
    },
  });

  const booksResource = rxResource({
    params: () => currentProject()?.id,
    stream: ({ params: projectId }) => (projectId ? bookService.getAll(projectId) : of([])),
  });

  const currentBook = computed(() => {
    const books = booksResource.value() ?? [];
    return books.find((b) => b.id === selectedBookId()) ?? books[0] ?? null;
  });

  const chapterManager = createChapterManager({
    booksResource: booksResource,
    currentBook: currentBook,
    currentProject: currentProject,
  });

  return {
    list: computed(() => booksResource.value() ?? []),
    isLoading: booksResource.isLoading,
    current: currentBook,
    chapter: chapterManager,

    select: (bookId: string) => {
      selectedBookId.set(bookId);
    },

    create: (request: BookRequest) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      bookService.create(projectId, request).subscribe((newBook) => {
        booksResource.update((list) => [...(list ?? []), newBook]);
      });
    },

    update: (bookId: string, request: BookRequest) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      bookService.update(projectId, bookId, request).subscribe((updated) => {
        booksResource.update((list) => (list ?? []).map((b) => (b.id === bookId ? updated : b)));
      });
    },

    delete: (bookId: string) => {
      const projectId = currentProject()?.id;
      if (!projectId) return;

      bookService.delete(projectId, bookId).subscribe(() => {
        booksResource.update((list) => (list ?? []).filter((b) => b.id !== bookId));
      });
    },
  };
}
