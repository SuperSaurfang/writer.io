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
import type { Book, BookRequest, ChapterRequest, ChapterSummary, Project } from '@app/core/models';
import { ConfirmDeleteDialog, SideBarHeaderComponent } from '@app/shared';
import type { ConfirmDeleteDialogData } from '@app/shared';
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
import { UpsertBookDialog, UpsertChapterDialog, BookExportDialog } from '@app/dialogs';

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
  protected readonly books = computed(() => { 
    console.log(this.projectContextService.book.list());
    return this.projectContextService.book.list()}
  );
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
  protected readonly isDeletingBook = computed(() => this.projectContextService.book.isLoading());
  protected readonly isDeletingChapter = signal(false);
  protected readonly isReorderingChapters = signal(false);
  hasChild = (_: number, node: ProjectTreeNode) => node.kind === 'book' && node.children.length > 0;

  constructor() {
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
      .open<UpsertBookDialog, { projectId: string; projectName: string }, BookRequest>(UpsertBookDialog, {
        data: { projectId, projectName: project.name },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((book) => {
        if (book) {
          this.projectContextService.book.create(book)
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
      .open<UpsertBookDialog, { projectId: string; projectName: string; book: Book }, BookRequest>(
        UpsertBookDialog,
        {
          data: { projectId, projectName: project.name, book },
          width: '560px',
          maxWidth: 'calc(100vw - 32px)',
        },
      )
      .afterClosed()
      .subscribe((updatedBook) => {
        if (updatedBook) {
          this.projectContextService.book.update(book.id, updatedBook)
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
        UpsertChapterDialog,
        { projectId: string; bookId: string; bookTitle: string },
        ChapterRequest
      >(UpsertChapterDialog, {
        data: { projectId, bookId: book.id, bookTitle: book.title },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((chapter) => {
        if (!chapter) {
          return;
        }
        this.projectContextService.book.chapter.create(chapter);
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
        UpsertChapterDialog,
        {
          projectId: string;
          bookId: string;
          bookTitle: string;
          chapter: Pick<ChapterSummary, 'id' | 'title'>;
        },
        ChapterRequest
      >(UpsertChapterDialog, {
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
          this.projectContextService.book.chapter.update(chapterNode.id, updatedChapter)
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

        this.projectContextService.book.chapter.delete(chapterNode.id);
      });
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
    // this.books.update((books) =>
    //   books.map((currentBook) =>
    //     currentBook.id === book.id ? { ...currentBook, chapters: orderedChapters } : currentBook,
    //   ),
    // );
    this.chaptersService.reorder(projectId, book.id, orderedChapterIds).subscribe({
      next: () => this.isReorderingChapters.set(false),
      error: (error: unknown) => {
        console.error('Kapitelreihenfolge konnte nicht gespeichert werden.', error);
        const originalChapterIds = new Set(currentChapterIds);
        // this.books.update((books) =>
        //   books.map((currentBook) => {
        //     if (currentBook.id !== book.id) {
        //       return currentBook;
        //     }

        //     const currentChaptersById = new Map(
        //       currentBook.chapters.map((chapter) => [chapter.id, chapter]),
        //     );
        //     const restoredChapters = currentChapterIds
        //       .map((chapterId) => currentChaptersById.get(chapterId))
        //       .filter((chapter): chapter is ChapterSummary => chapter !== undefined);
        //     const addedChapters = currentBook.chapters.filter(
        //       (chapter) => !originalChapterIds.has(chapter.id),
        //     );
        //     return { ...currentBook, chapters: [...restoredChapters, ...addedChapters] };
        //   }),
        // );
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
        this.projectContextService.book.delete(book.id);
      });
  }

  private getActiveProjectId(): string | null {
    return this.projectSession.state().projectId;
  }
}
