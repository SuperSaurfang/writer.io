import { Book, BookRequest } from '@app/core/models';
import { ChapterManager, createChapterManager } from './chapter-manager';
import { createEnityListManager, EntityListManager, listResourceUpdater, ManagerDeps } from './entity-manager';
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

      if (previous && books.some((b) => b.id === previous.value)) {
        return previous.value;
      }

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

  const entityManager = createEnityListManager<Book, BookRequest>({
    currentProject: currentProject,
    selectedId: selectedBookId,
    currentListResource: booksResource,
    stateUpdater: listResourceUpdater(booksResource),
    api: {
      create: (projectId, request) => bookService.create(projectId, request),
      update: (projectId, bookId, request) => bookService.update(projectId, bookId, request),
      delete: (projectId, bookId) => bookService.delete(projectId, bookId)
    }
  })

  return {
    ...entityManager,
    chapter: chapterManager,
    clear: () => {
      selectedBookId.set(null);
      chapterManager.clear();
    }
  }
}
