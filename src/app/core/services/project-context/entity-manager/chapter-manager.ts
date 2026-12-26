import { Book, Chapter, ChapterRequest, ChapterSummary, Project } from '@app/core/models';
import { EntityManager } from './entity-manager';
import { computed, inject, linkedSignal, ResourceRef, Signal } from '@angular/core';
import { ChaptersService } from '@app/core/services';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';

export type ChapterManager = EntityManager<Chapter, ChapterRequest> & {
  reorder(chapterIds: readonly string[]): void;
};

export type ChapterManagerDeps = {
  readonly currentProject: Signal<Project | null>;
  readonly selectedBookId: Signal<string | null>;
  readonly booksResource: ResourceRef<readonly Book[] | undefined>;
};

export function createChapterManager(deps: ChapterManagerDeps): ChapterManager {
  const chapterService = inject(ChaptersService);
  const { currentProject, booksResource, selectedBookId } = deps;

  const selectedChapterId = linkedSignal<string | null>(() => {
    const bookId = selectedBookId();
    const book = booksResource.value()?.find((b) => b.id === bookId);
    return book?.chapters[0]?.id ?? null;
  });

  const currentChapterResource = rxResource({
    params: () => ({
      projectId: currentProject()?.id,
      bookId: selectedBookId(),
      chapterId: selectedChapterId(),
    }),
    stream: ({ params }) => {
      if (!params.projectId || !params.bookId || !params.chapterId) {
        return of(null);
      }
      return chapterService.getById(params.projectId, params.bookId, params.chapterId);
    },
  });

  return {
    isLoading: booksResource.isLoading,
    current: computed(() => currentChapterResource.value() ?? null),
    select: (chapterId) => selectedChapterId.set(chapterId),

    create: (request: ChapterRequest) => {
      const projectId = currentProject()?.id;
      const bookId = selectedBookId();
      if (!projectId || !bookId) return;

      chapterService.create(projectId, bookId, request).subscribe((chapter) => {
        booksResource.update((books) =>
          (books ?? []).map((b) =>
            b.id === bookId ? { ...b, chapters: [...b.chapters, chapter] } : b,
          ),
        );
        selectedChapterId.set(chapter.id);
        currentChapterResource.set(chapter);
      });
    },

    update: (chapterId: string, request: ChapterRequest) => {
      const projectId = currentProject()?.id;
      const bookId = selectedBookId();
      if (!projectId || !bookId) return;

      chapterService.update(projectId, bookId, chapterId, request).subscribe((chapter) => {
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

        selectedChapterId.set(chapter.id);
        currentChapterResource.set(chapter);
      });
    },

    delete: (chapterId: string) => {
      const projectId = currentProject()?.id;
      const bookId = selectedBookId();
      if (!projectId || !bookId) return;

      chapterService.delete(projectId, bookId, chapterId).subscribe(() => {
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
        if (selectedChapterId() === chapterId) {
          selectedChapterId.set(null);
        }
        currentChapterResource.set(undefined);
      });
    },

    reorder: (chapterIds: readonly string[]) => {
      const projectId = currentProject()?.id;
      const bookId = selectedBookId();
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
  };
}
