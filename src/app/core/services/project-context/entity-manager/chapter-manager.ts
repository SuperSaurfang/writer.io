import { Book, Chapter, ChapterRequest, ChapterSummary, Project } from '@app/core/models';
import { createEntityManager, EntityManager, ManagerDeps, singleResourceUpdater } from './entity-manager';
import { computed, inject, linkedSignal, ResourceRef, Signal } from '@angular/core';
import { ChaptersService } from '@app/core/services';
import { rxResource } from '@angular/core/rxjs-interop';
import { EMPTY, of, tap } from 'rxjs';

export type ChapterManager = EntityManager<Chapter, ChapterRequest> & {
  reorder(chapterIds: readonly string[]): void;
};

export type ChapterManagerDeps = ManagerDeps & {
  readonly currentBook: Signal<Book | null>;
  readonly booksResource: ResourceRef<readonly Book[] | undefined>;
};

export function createChapterManager(deps: ChapterManagerDeps): ChapterManager {
  const chapterService = inject(ChaptersService);
  const { currentProject, booksResource, currentBook } = deps;

  const selectedChapterId = linkedSignal<string | null>(() => {
    const book = currentBook();
    return book?.chapters[0]?.id ?? null;
  });

  const currentChapterResource = rxResource({
    params: () => ({
      projectId: currentProject()?.id,
      bookId: currentBook()?.id,
      chapterId: selectedChapterId(),
    }),
    stream: ({ params }) => {
      if (!params.projectId || !params.bookId || !params.chapterId) {
        return of(null);
      }
      return chapterService.getById(params.projectId, params.bookId, params.chapterId);
    },
  });

  const entityManager = createEntityManager<Chapter, ChapterRequest>({
    currentProject: currentProject,
    currentResource: currentChapterResource,
    selectedId: selectedChapterId,
    stateUpdater: singleResourceUpdater(currentChapterResource, selectedChapterId),
    api: {
      create: (projectId, request) => {
        const bookId = currentBook()?.id;
        if (!bookId) return EMPTY;
        
        return chapterService.create(projectId, bookId, request).pipe(
          tap((chapter) => {
            booksResource.update((books) =>
              (books ?? []).map((b) =>
                b.id === bookId ? { ...b, chapters: [...b.chapters, chapter] } : b,
              ),
            );
          })
        );
      },

      update: (projectId, chapterId, request) => {
        const bookId = currentBook()?.id;
        if (!bookId) return EMPTY;
        
        return chapterService.update(projectId, bookId, chapterId, request).pipe(
          tap((chapter) => {
            booksResource.update((books) =>
              (books ?? []).map((b) =>
                b.id === bookId
                  ? {
                      ...b,
                      chapters: b.chapters.map((c) => (c.id === chapterId ? chapter : c)),
                    }
                  : b,
              ),
            );
          })
        );
      },

      delete: (projectId, chapterId) => {
        const bookId = currentBook()?.id;
        if (!bookId) return EMPTY;

        return chapterService.delete(projectId, bookId, chapterId).pipe(
          tap(() => {
            booksResource.update((books) =>
              (books ?? []).map((b) =>
                b.id === bookId
                  ? {
                      ...b,
                      chapters: b.chapters.filter((c) => c.id !== chapterId),
                    }
                  : b,
              ),
            );
          })
        );
      }
    }
  })
  
  return {
    ...entityManager,
    reorder: (chapterIds: readonly string[]) => {
      const projectId = currentProject()?.id;
      const bookId = currentBook()?.id;
      if (!projectId || !bookId) return;

      booksResource.update((books) =>
        (books ?? []).map((b) => {
          if (b.id !== bookId) return b;

          const sortedChapters = chapterIds
            .map((id) => b.chapters.find((c) => c.id === id))
            .filter((c): c is ChapterSummary => c !== undefined);

          return { ...b, chapters: sortedChapters };
        }),
      );

      chapterService.reorder(projectId, bookId, chapterIds).subscribe(() => {});
    },
  }
}
