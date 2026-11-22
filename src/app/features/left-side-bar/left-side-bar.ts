import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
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
import { BooksService, ProjectsService } from '@app/core/services';
import { ChaptersService } from '@app/core/services';
import type { Book, Chapter, Project } from '@app/core/services';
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
import { DeleteBookDialog } from './delete-book-dialog';
import { CreateChapterDialog } from './create-chapter-dialog';
import { CreateBookDialog } from './create-book-dialog';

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
  selector: 'app-left-side-bar',
  imports: [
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
  ],
  templateUrl: './left-side-bar.html',
  styleUrl: './left-side-bar.scss',
})
export class LeftSideBar {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly projectsService = inject(ProjectsService);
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
  protected readonly getBookTreeExpansionKey = (node: ProjectTreeNode) =>
    `${node.kind}:${node.id}`;
  protected readonly trackBookTreeNode = (_: number, node: ProjectTreeNode) =>
    node.kind === 'book'
      ? `${node.id}:${node.children.length > 0 ? 'branch' : 'leaf'}`
      : `${node.id}:chapter`;
  protected readonly isLoading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly lastOpenedProjectError = signal<string | null>(null);
  protected readonly bookActionError = signal<string | null>(null);
  protected readonly isDeletingBook = signal(false);
  hasChild = (_: number, node: ProjectTreeNode) =>
    node.kind === 'book' && node.children.length > 0;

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
                  console.error('Zuletzt geöffnetes Projekt konnte nicht gespeichert werden.', error);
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

    merge(
      activeProjectIds,
      this.refreshOverview.pipe(map(() => this.getActiveProjectId())),
    )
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
      .open<CreateBookDialog, { projectId: string; projectName: string }, Book>(
        CreateBookDialog,
        {
          data: { projectId, projectName: project.name },
          width: '560px',
          maxWidth: 'calc(100vw - 32px)',
        },
      )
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
      .open<
        CreateBookDialog,
        { projectId: string; projectName: string; book: Book },
        Book
      >(CreateBookDialog, {
        data: { projectId, projectName: project.name, book },
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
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
        Chapter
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
              ? {
                  ...currentBook,
                  chapters: [
                    ...currentBook.chapters,
                    {
                      id: chapter.id,
                      bookId: chapter.bookId,
                      title: chapter.title,
                      createdAt: chapter.createdAt,
                      lastEditedAt: chapter.lastEditedAt,
                    },
                  ],
                }
              : currentBook,
          ),
        );

        afterNextRender(
          () => {
            const bookTreeNode = this.bookTreeData().find(
              (node): node is BookTreeNode =>
                node.kind === 'book' && node.id === chapter.bookId,
            );
            if (bookTreeNode) {
              this.bookTree()?.expand(bookTreeNode);
            }
          },
          { injector: this.injector },
        );

        void this.router
          .navigateByUrl(
            `/app/write/${encodeURIComponent(projectId)}/books/${encodeURIComponent(chapter.bookId)}/chapters/${encodeURIComponent(chapter.id)}`,
          )
          .catch((error: unknown) => {
            console.error('Erstelltes Kapitel konnte nicht geöffnet werden.', error);
            this.bookActionError.set(
              'Das Kapitel wurde erstellt, konnte aber nicht geöffnet werden.',
            );
          });
      });
  }

  protected openChapter(chapterNode: ChapterTreeNode): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }

    void this.router
      .navigateByUrl(
        `/app/write/${encodeURIComponent(projectId)}/books/${encodeURIComponent(chapterNode.bookId)}/chapters/${encodeURIComponent(chapterNode.id)}`,
      )
      .catch((error: unknown) => {
        console.error('Kapitel konnte nicht geöffnet werden.', error);
        this.bookActionError.set('Das Kapitel konnte nicht geöffnet werden.');
      });
  }

  protected deleteBook(bookNode: BookTreeNode): void {
    const projectId = this.projectId();
    const book = this.books().find((currentBook) => currentBook.id === bookNode.id);
    if (!projectId || !book || this.isDeletingBook()) {
      return;
    }

    this.dialog
      .open<DeleteBookDialog, { bookTitle: string }, boolean>(DeleteBookDialog, {
        data: { bookTitle: book.title },
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true || this.isDeletingBook()) {
          return;
        }

        this.bookActionError.set(null);
        this.isDeletingBook.set(true);
        this.booksService.delete(projectId, book.id).subscribe({
          next: () => {
            this.books.update((books) => books.filter((currentBook) => currentBook.id !== book.id));
            this.isDeletingBook.set(false);
          },
          error: (error: unknown) => {
            console.error('Buch konnte nicht gelöscht werden.', error);
            this.bookActionError.set('Das Buch konnte nicht gelöscht werden. Bitte versuche es erneut.');
            this.isDeletingBook.set(false);
          },
        });
      });
  }

  private getActiveProjectId(): string | null {
    let activeRoute = this.router.routerState.snapshot.root;
    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }

    return activeRoute.paramMap.get('projectId');
  }
}
