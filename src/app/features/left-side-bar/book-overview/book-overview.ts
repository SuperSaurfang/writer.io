import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { CdkDrag, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import type { CdkDragDrop } from '@angular/cdk/drag-drop';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatProgressBar } from '@angular/material/progress-bar';
import {
  MatTree,
  MatTreeNode,
  MatTreeNodeDef,
  MatTreeNodePadding,
  MatTreeNodeToggle,
} from '@angular/material/tree';
import { NavigationEnd, Router } from '@angular/router';
import { BooksService, ProjectsService, ProjectSessionService, ProjectManagerService, ProjectContextService } from '@app/core/services';
import { ChaptersService } from '@app/core/services';
import type { Book, ChapterSummary, Project } from '@app/core/models';
import { ConfirmDeleteDialog, SideBarHeaderComponent } from '@app/shared';
import type { ConfirmDeleteDialogData } from '@app/shared';
import { BookExportDialog } from './dialogs/book-export-dialog';
import {
  catchError,
  distinctUntilChanged,
  filter,
  forkJoin,
  map,
  merge,
  of,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { CreateChapterDialog } from './dialogs/create-chapter-dialog';
import { CreateBookDialog } from './dialogs/create-book-dialog';

type ChapterTreeNode = {
  id: string;
  bookId: string;
  kind: 'chapter';
  title: string;
  children: [];
};

type BookTreeNode = {
  id: string;
  kind: 'book';
  title: string;
  description: string | null;
  children: ChapterTreeNode[];
};

type ProjectTreeNode = BookTreeNode | ChapterTreeNode;

@Component({
  selector: 'app-book-overview',
  imports: [
    CdkDrag,
    CdkDropList,
    MatButton,
    MatIcon,
    MatIconButton,
    MatMenu,
    MatMenuContent,
    MatMenuItem,
    MatMenuTrigger,
    MatProgressBar,
    MatTree,
    MatTreeNodeDef,
    MatTreeNode,
    MatTreeNodePadding,
    MatTreeNodeToggle,
    SideBarHeaderComponent,
  ],
  templateUrl: './book-overview.html',
  styleUrl: './book-overview.scss',
})
export class BookOverview {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly projectsService = inject(ProjectsService);
  private readonly projectManagerService = inject(ProjectManagerService);
  private readonly projectContextService = inject(ProjectContextService);
  private readonly projectSession = inject(ProjectSessionService);
  private readonly booksService = inject(BooksService);
  private readonly chaptersService = inject(ChaptersService);
  private readonly bookTree = viewChild<MatTree<ProjectTreeNode>>('bookTree');
  private readonly dialog = inject(MatDialog);
  private readonly refreshOverview = new Subject<void>();

  protected readonly projectId = signal<string | null>(null);
  protected readonly project = signal<Project | null>(null);
  protected readonly books = signal<readonly Book[]>([]);
  protected readonly bookTreeData = computed<ProjectTreeNode[]>(() =>
    this.books().map((book) => ({
      id: book.id,
      kind: 'book',
      title: book.title,
      description: book.description,
      children: book.chapters.map((chapter) => ({
        id: chapter.id,
        bookId: book.id,
        kind: 'chapter',
        title: chapter.title,
        children: [],
      })),
    })),
  );
  protected readonly getBookTreeChildren = (node: ProjectTreeNode) => node.children;
  protected readonly getBookTreeExpansionKey = (node: ProjectTreeNode) => `${node.kind}:${node.id}`;
  protected readonly trackBookTreeNode = (_: number, node: ProjectTreeNode) =>
    node.kind === 'book'
      ? `${node.id}:${node.children.length > 0 ? 'branch' : 'leaf'}`
      : `${node.id}:chapter`;
  protected readonly isLoading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly lastOpenedProjectError = signal<string | null>(null);
  protected readonly bookActionError = signal<string | null>(null);
  protected readonly isDeletingBook = signal(false);
  protected readonly isDeletingChapter = signal(false);
  protected readonly isReorderingChapters = signal(false);
  hasChild = (_: number, node: ProjectTreeNode) => node.kind === 'book' && node.children.length > 0;

  constructor() {
    this.chaptersService.chapterTitleUpdates$
      .pipe(takeUntilDestroyed())
      .subscribe((chapter) => this.updateChapterSummary(chapter));

    const activeProjectIds = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.getActiveProjectId()),
      startWith(this.getActiveProjectId()),
      distinctUntilChanged(),
    );

    activeProjectIds
      .pipe(
        tap(() => this.lastOpenedProjectError.set(null)),
        switchMap((projectId) =>
          projectId
            ? this.projectsService.markAsLastOpened(projectId).pipe(
                catchError((error: unknown) => {
                  console.error(
                    'Zuletzt geöffnetes Projekt konnte nicht gespeichert werden.',
                    error,
                  );
                  this.lastOpenedProjectError.set(
                    'Das zuletzt geöffnete Projekt konnte nicht gespeichert werden.',
                  );
                  return of(undefined);
                }),
              )
            : of(undefined),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();

    merge(activeProjectIds, this.refreshOverview.pipe(map(() => this.getActiveProjectId())))
      .pipe(
        tap((projectId) => {
          this.projectId.set(projectId);
          this.project.set(null);
          this.books.set([]);
          this.error.set(null);
          this.isLoading.set(projectId !== null);
        }),
        switchMap((projectId) =>
          projectId
            ? forkJoin({
                project: this.projectsService.getById(projectId),
                books: this.booksService.getAll(projectId),
              }).pipe(
                catchError((error: unknown) => {
                  console.error('Projektübersicht konnte nicht geladen werden.', error);
                  this.error.set('Die Projektübersicht konnte nicht geladen werden.');
                  this.isLoading.set(false);
                  return of(null);
                }),
              )
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((overview) => {
        if (!overview) {
          return;
        }

        this.project.set(overview.project);
        this.books.set(overview.books);
        this.isLoading.set(false);
      });
  }

  protected retry(): void {
    this.refreshOverview.next();
  }

  protected openCreateBookDialog(): void {
    const project = this.project();
    const projectId = this.projectId();
    if (!project || !projectId) {
      return;
    }

    this.bookActionError.set(null);
    this.dialog
      .open<CreateBookDialog, { projectId: string; projectName: string }, Book>(CreateBookDialog, {
        data: { projectId, projectName: project.name },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((book) => {
        if (book) {
          this.books.update((books) => [...books, book]);
        }
      });
  }

  protected openEditBookDialog(bookNode: BookTreeNode): void {
    const project = this.project();
    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === bookNode.id);
    if (!project || !projectId || !book) {
      return;
    }

    this.bookActionError.set(null);
    this.dialog
      .open<CreateBookDialog, { projectId: string; projectName: string; book: Book }, Book>(
        CreateBookDialog,
        {
          data: { projectId, projectName: project.name, book },
          width: '560px',
          maxWidth: 'calc(100vw - 32px)',
        },
      )
      .afterClosed()
      .subscribe((updatedBook) => {
        if (updatedBook) {
          this.books.update((books) =>
            books.map((currentBook) =>
              currentBook.id === updatedBook.id ? updatedBook : currentBook,
            ),
          );
        }
      });
  }

  protected openCreateChapterDialog(bookNode: BookTreeNode): void {
    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === bookNode.id);
    if (!projectId || !book) {
      return;
    }

    this.bookActionError.set(null);
    this.dialog
      .open<
        CreateChapterDialog,
        { projectId: string; bookId: string; bookTitle: string },
        ChapterSummary
      >(CreateChapterDialog, {
        data: { projectId, bookId: book.id, bookTitle: book.title },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((chapter) => {
        if (!chapter) {
          return;
        }

        this.books.update((books) =>
          books.map((currentBook) =>
            currentBook.id === chapter.bookId
              ? { ...currentBook, chapters: [...currentBook.chapters, chapter] }
              : currentBook,
          ),
        );

        afterNextRender(
          () => {
            const bookTreeNode = this.bookTreeData().find(
              (node): node is BookTreeNode => node.kind === 'book' && node.id === chapter.bookId,
            );
            if (bookTreeNode) {
              this.bookTree()?.expand(bookTreeNode);
            }
          },
          { injector: this.injector },
        );

        this.projectSession.selectChapter(chapter.bookId, chapter.id);
        void this.router
          .navigateByUrl(
            '/app/write',
          )
          .catch((error: unknown) => {
            console.error('Erstelltes Kapitel konnte nicht geöffnet werden.', error);
            this.bookActionError.set(
              'Das Kapitel wurde erstellt, konnte aber nicht geöffnet werden.',
            );
          });
      });
  }

  protected openExportDialog(bookNode: BookTreeNode): void {
    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === bookNode.id);
    if (!projectId || !book) {
      return;
    }

    this.bookActionError.set(null);
    this.dialog.open<BookExportDialog, { projectId: string; book: Book }>(BookExportDialog, {
      data: { projectId, book },
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
    });
  }

  protected openChapterContextMenu(event: MouseEvent, trigger: MatMenuTrigger): void {
    event.preventDefault();
    trigger.openMenu();
  }

  protected openEditChapterTitleDialog(chapterNode: ChapterTreeNode): void {
    const project = this.project();
    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === chapterNode.bookId);
    if (!project || !projectId || !book) {
      return;
    }

    this.bookActionError.set(null);
    this.dialog
      .open<
        CreateChapterDialog,
        {
          projectId: string;
          bookId: string;
          bookTitle: string;
          chapter: Pick<ChapterSummary, 'id' | 'title'>;
        },
        ChapterSummary
      >(CreateChapterDialog, {
        data: {
          projectId,
          bookId: book.id,
          bookTitle: book.title,
          chapter: { id: chapterNode.id, title: chapterNode.title },
        },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((updatedChapter) => {
        if (updatedChapter) {
          this.updateChapterSummary(updatedChapter);
        }
      });
  }

  protected deleteChapter(chapterNode: ChapterTreeNode): void {
    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === chapterNode.bookId);
    if (!projectId || !book || this.isDeletingChapter()) {
      return;
    }

    this.dialog
      .open<ConfirmDeleteDialog, ConfirmDeleteDialogData, boolean>(ConfirmDeleteDialog, {
        data: { itemType: 'Kapitel', itemName: chapterNode.title },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true || this.isDeletingChapter()) {
          return;
        }

        this.bookActionError.set(null);
        this.isDeletingChapter.set(true);
        this.chaptersService.delete(projectId, book.id, chapterNode.id).subscribe({
          next: () => {
            this.books.update((books) =>
              books.map((currentBook) =>
                currentBook.id === book.id
                  ? {
                      ...currentBook,
                      chapters: currentBook.chapters.filter(
                        (chapter) => chapter.id !== chapterNode.id,
                      ),
                    }
                  : currentBook,
              ),
            );
            this.isDeletingChapter.set(false);

            if (this.router.url.includes(`/books/${book.id}/chapters/${chapterNode.id}`)) {
              this.projectSession.clearChapter();
              void this.router
                .navigateByUrl('/app/write')
                .catch((error: unknown) => {
                  console.error('Gelöschtes Kapitel konnte nicht verlassen werden.', error);
                  this.bookActionError.set(
                    'Das Kapitel wurde gelöscht, die Editoransicht konnte aber nicht verlassen werden.',
                  );
                });
            }
          },
          error: (error: unknown) => {
            console.error('Kapitel konnte nicht gelöscht werden.', error);
            this.bookActionError.set(
              'Das Kapitel konnte nicht gelöscht werden. Bitte versuche es erneut.',
            );
            this.isDeletingChapter.set(false);
          },
        });
      });
  }

  private updateChapterSummary(chapter: ChapterSummary): void {
    this.books.update((books) =>
      books.map((book) =>
        book.id === chapter.bookId
          ? {
              ...book,
              chapters: book.chapters.map((currentChapter) =>
                currentChapter.id === chapter.id ? chapter : currentChapter,
              ),
            }
          : book,
      ),
    );
  }

  protected openChapter(chapterNode: ChapterTreeNode): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }

    this.projectSession.selectChapter(chapterNode.bookId, chapterNode.id);
    void this.router
      .navigateByUrl('/app/write')
      .catch((error: unknown) => {
        console.error('Kapitel konnte nicht geöffnet werden.', error);
        this.bookActionError.set('Das Kapitel konnte nicht geöffnet werden.');
      });
  }

  protected readonly canSortChapter = (
    index: number,
    drag: CdkDrag<ProjectTreeNode>,
    drop: CdkDropList<ProjectTreeNode[]>,
  ): boolean => {
    const draggedChapter = drag.data;
    if (draggedChapter.kind !== 'chapter') {
      return false;
    }

    const chapterIndexes = drop
      .getSortedItems()
      .map((item, itemIndex) =>
        item.data.kind === 'chapter' && item.data.bookId === draggedChapter.bookId ? itemIndex : -1,
      )
      .filter((itemIndex) => itemIndex >= 0);
    if (chapterIndexes.length === 0) {
      return false;
    }

    return index >= Math.min(...chapterIndexes) && index <= Math.max(...chapterIndexes);
  };

  protected reorderChapters(event: CdkDragDrop<ProjectTreeNode[]>): void {
    const draggedChapter = event.item.data;
    if (draggedChapter.kind !== 'chapter') {
      return;
    }

    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === draggedChapter.bookId);
    if (!projectId || !book || this.isReorderingChapters()) {
      return;
    }

    const sortedItems = event.container
      .getSortedItems()
      .map((item) => item.data as ProjectTreeNode);
    const currentChapterIds = book.chapters.map((chapter) => chapter.id);
    const originalChapterPositions = sortedItems
      .map((node, index) => (node.kind === 'chapter' && node.bookId === book.id ? index : -1))
      .filter((index) => index >= 0);
    const firstChapterPosition = originalChapterPositions[0];
    const lastChapterPosition = originalChapterPositions.at(-1);
    if (
      firstChapterPosition === undefined ||
      lastChapterPosition === undefined ||
      event.currentIndex < firstChapterPosition ||
      event.currentIndex > lastChapterPosition
    ) {
      return;
    }

    if (
      event.previousIndex < 0 ||
      event.previousIndex >= sortedItems.length ||
      event.currentIndex < 0 ||
      event.currentIndex >= sortedItems.length
    ) {
      return;
    }

    moveItemInArray(sortedItems, event.previousIndex, event.currentIndex);
    const bookChapterItems = sortedItems.filter(
      (node): node is ChapterTreeNode => node.kind === 'chapter' && node.bookId === book.id,
    );
    if (bookChapterItems.length !== currentChapterIds.length) {
      return;
    }

    const chapterPositions = sortedItems
      .map((node, index) => (node.kind === 'chapter' && node.bookId === book.id ? index : -1))
      .filter((index) => index >= 0);
    const firstReorderedChapterPosition = chapterPositions[0];
    const lastReorderedChapterPosition = chapterPositions.at(-1);
    if (
      firstReorderedChapterPosition === undefined ||
      lastReorderedChapterPosition === undefined ||
      lastReorderedChapterPosition - firstReorderedChapterPosition + 1 !== bookChapterItems.length
    ) {
      return;
    }

    const orderedChapterIds = bookChapterItems.map((chapter) => chapter.id);
    if (orderedChapterIds.every((chapterId, index) => chapterId === currentChapterIds[index])) {
      return;
    }

    const chaptersById = new Map(book.chapters.map((chapter) => [chapter.id, chapter]));
    const orderedChapters = orderedChapterIds
      .map((chapterId) => chaptersById.get(chapterId))
      .filter((chapter): chapter is ChapterSummary => chapter !== undefined);
    if (orderedChapters.length !== book.chapters.length) {
      return;
    }

    this.isReorderingChapters.set(true);
    this.books.update((books) =>
      books.map((currentBook) =>
        currentBook.id === book.id ? { ...currentBook, chapters: orderedChapters } : currentBook,
      ),
    );
    this.chaptersService.reorder(projectId, book.id, orderedChapterIds).subscribe({
      next: () => this.isReorderingChapters.set(false),
      error: (error: unknown) => {
        console.error('Kapitelreihenfolge konnte nicht gespeichert werden.', error);
        const originalChapterIds = new Set(currentChapterIds);
        this.books.update((books) =>
          books.map((currentBook) => {
            if (currentBook.id !== book.id) {
              return currentBook;
            }

            const currentChaptersById = new Map(
              currentBook.chapters.map((chapter) => [chapter.id, chapter]),
            );
            const restoredChapters = currentChapterIds
              .map((chapterId) => currentChaptersById.get(chapterId))
              .filter((chapter): chapter is ChapterSummary => chapter !== undefined);
            const addedChapters = currentBook.chapters.filter(
              (chapter) => !originalChapterIds.has(chapter.id),
            );
            return { ...currentBook, chapters: [...restoredChapters, ...addedChapters] };
          }),
        );
        this.isReorderingChapters.set(false);
        this.bookActionError.set(
          'Die Kapitelreihenfolge konnte nicht gespeichert werden. Die vorherige Reihenfolge wurde wiederhergestellt.',
        );
      },
    });
  }

  protected deleteBook(bookNode: BookTreeNode): void {
    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === bookNode.id);
    if (!projectId || !book || this.isDeletingBook()) {
      return;
    }

    this.dialog
      .open<ConfirmDeleteDialog, ConfirmDeleteDialogData, boolean>(ConfirmDeleteDialog, {
        data: { itemType: 'Buch', itemName: book.title },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true || this.isDeletingBook()) {
          return;
        }

        this.bookActionError.set(null);
        this.isDeletingBook.set(true);
        this.projectContextService.book.delete(book.id);
        this.booksService.delete(projectId, book.id).subscribe({
          next: () => {
            this.books.update((books) => books.filter((currentBook) => currentBook.id !== book.id));
            this.isDeletingBook.set(false);
          },
          error: (error: unknown) => {
            console.error('Buch konnte nicht gelöscht werden.', error);
            this.bookActionError.set(
              'Das Buch konnte nicht gelöscht werden. Bitte versuche es erneut.',
            );
            this.isDeletingBook.set(false);
          },
        });
      });
  }

  private getActiveProjectId(): string | null {
    return this.projectSession.state().projectId;
  }
}
