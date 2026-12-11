import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { MatTooltip } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { editorViewCtx } from '@milkdown/kit/core';
import { TextSelection } from '@milkdown/kit/prose/state';
import { ChaptersService, SideBarToggleService } from '@app/core/services';
import { AiAssistantWorkspaceService } from '@app/core/services/ai-assistant-workspace';
import type { Chapter, ChapterRequest } from '@app/core/models';
import { Crepe, CrepeFeature } from '@milkdown/crepe';
import { replaceAll } from '@milkdown/kit/utils';
import {
  catchError,
  concatMap,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  groupBy,
  map,
  merge,
  mergeMap,
  of,
  Subject,
  switchMap,
  tap,
} from 'rxjs';

type ChapterRouteParams = {
  projectId: string | null;
  bookId: string | null;
  chapterId: string | null;
};

type ChapterSaveChange = {
  projectId: string;
  bookId: string;
  chapterId: string;
  title: string;
  markdownContent: string;
};

@Component({
  selector: 'app-story-editor',
  imports: [MatButton, MatIcon, MatTooltip],
  templateUrl: './story-editor.html',
  styleUrl: './story-editor.scss',
})
export class StoryEditor implements OnInit, OnDestroy {
  private readonly editorMount = viewChild.required<ElementRef<HTMLDivElement>>('editorMount');
  private readonly route = inject(ActivatedRoute);
  private readonly chaptersService = inject(ChaptersService);
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private readonly aiAssistantWorkspace = inject(AiAssistantWorkspaceService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);
  private readonly retryChapterLoad = new Subject<void>();
  private readonly chapterChanges = new Subject<ChapterSaveChange>();
  private routeParams: ChapterRouteParams = {
    projectId: null,
    bookId: null,
    chapterId: null,
  };
  private editor: Crepe | null = null;
  private editorViewReady = false;
  private destroyed = false;
  private pendingSearchTerm: string | null = null;

  protected readonly chapter = signal<Chapter | null>(null);
  protected readonly chapterLoadError = signal<string | null>(null);
  protected readonly isLoadingChapter = signal(false);
  protected readonly chapterTitle = signal('');
  protected readonly chapterTitleInvalid = computed(() => this.chapterTitle().trim().length === 0);
  protected readonly markdownHeadingMatchesTitle = computed(() => {
    const title = this.chapterTitle().trim();
    const firstLine = this.markdown().trimStart().split(/\r?\n/, 1)[0]?.trim() ?? '';
    const heading = firstLine.match(/^#\s+(.+?)\s*#*\s*$/)?.[1]?.trim();
    return title.length > 0 && heading === title;
  });
  protected readonly markdown = signal('');
  protected readonly isRawMarkdown = signal(false);
  protected readonly editorReady = signal(false);
  protected readonly editorError = signal<string | null>(null);

  constructor() {
    effect(() => {
      const chapter = this.chapter();
      const projectId = this.routeParams.projectId;
      if (!chapter || !projectId) {
        this.aiAssistantWorkspace.clearSummaryContext('chapter');
        return;
      }

      this.aiAssistantWorkspace.setSummaryContext({
        kind: 'chapter',
        projectId,
        chapterId: chapter.id,
        title: this.chapterTitle().trim() || chapter.title,
      });
    });
    this.destroyRef.onDestroy(() =>
      this.aiAssistantWorkspace.clearSummaryContext('chapter'),
    );

    this.chapterChanges
      .pipe(
        groupBy((change) => change.chapterId),
        mergeMap((chapterChanges) =>
          chapterChanges.pipe(
            debounceTime(800),
            distinctUntilChanged(
              (previous, current) =>
                previous.title === current.title &&
                previous.markdownContent === current.markdownContent,
            ),
            concatMap((change) => this.saveChapter(change)),
          ),
        ),
      )
      .subscribe();

    afterNextRender(() => {
      this.editorViewReady = true;
      this.ensureEditorInitialized();
    });
  }

  ngOnInit(): void {
    this.sideBarToggleService.setSideBarOpen('left', true);

    this.route.queryParamMap
      .pipe(
        map((params) => params.get('search')),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((searchTerm) => {
        this.pendingSearchTerm = searchTerm;
        this.focusSearchMatch();
      });

    const routeParams = this.route.paramMap.pipe(
      map((params): ChapterRouteParams => ({
        projectId: params.get('projectId'),
        bookId: params.get('bookId'),
        chapterId: params.get('chapterId'),
      })),
      distinctUntilChanged(
        (previous, current) =>
          previous.projectId === current.projectId &&
          previous.bookId === current.bookId &&
          previous.chapterId === current.chapterId,
      ),
    );

    merge(routeParams, this.retryChapterLoad.pipe(map(() => this.routeParams)))
      .pipe(
        tap((params) => {
          this.routeParams = params;
          this.chapter.set(null);
          this.chapterLoadError.set(null);
          this.chapterTitle.set('');
          this.isLoadingChapter.set(Boolean(params.projectId && params.bookId && params.chapterId));
          this.markdown.set('');

          if (!params.chapterId) {
            this.replaceEditorMarkdown('');
          }
        }),
        switchMap(({ projectId, bookId, chapterId }) => {
          if (!projectId || !bookId || !chapterId) {
            return of(null);
          }

          return this.chaptersService.getById(projectId, bookId, chapterId).pipe(
            catchError((error: unknown) => {
              console.error('Kapitel konnte nicht geladen werden.', error);
              this.chapterLoadError.set('Das Kapitel konnte nicht geladen werden.');
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((chapter) => {
        this.isLoadingChapter.set(false);
        if (chapter) {
          this.chapter.set(chapter);
          this.chapterTitle.set(chapter.title);
          this.markdown.set(chapter.markdownContent);
          this.replaceEditorMarkdown(chapter.markdownContent);
          this.focusSearchMatch();
        }

        this.ensureEditorInitialized();
      });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.chapterChanges.complete();
    if (this.editor) {
      this.destroyMilkdown(this.editor);
      this.editor = null;
    }
  }

  protected retryChapter(): void {
    this.retryChapterLoad.next();
  }

  protected toggleEditorMode(): void {
    if (!this.editorReady() || !this.editor) {
      return;
    }

    if (this.isRawMarkdown()) {
      this.replaceEditorMarkdown(this.markdown());
      this.isRawMarkdown.set(false);
      return;
    }

    this.markdown.set(this.editor.getMarkdown());
    this.queueChapterSave(this.chapterTitle(), this.markdown());
    this.isRawMarkdown.set(true);
  }

  protected updateMarkdown(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) {
      this.markdown.set(event.target.value);
      this.queueChapterSave(this.chapterTitle(), event.target.value);
    }
  }

  protected updateChapterTitle(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.chapterTitle.set(event.target.value);
      this.queueChapterSave(event.target.value, this.markdown());
    }
  }

  private ensureEditorInitialized(): void {
    if (
      !this.editorViewReady ||
      this.isLoadingChapter() ||
      this.chapterLoadError() ||
      this.editor
    ) {
      return;
    }

    void this.initializeEditor();
  }

  private async initializeEditor(): Promise<void> {
    try {
      const crepe = new Crepe({
        root: this.editorMount().nativeElement,
        featureConfigs: {
          [CrepeFeature.Placeholder]: {
            text: 'Schreibe hier deine Geschichte...',
            mode: 'doc',
          },
        },
      });
      this.editor = crepe;
      crepe.on((listener) => {
        listener.markdownUpdated((_context, markdown) => {
          this.markdown.set(markdown);
          this.queueChapterSave(this.chapterTitle(), markdown);
        });
      });

      await crepe.create();
      if (this.destroyed) {
        this.destroyMilkdown(crepe);
        this.editor = null;
        return;
      }

      const initialMarkdown = this.chapter()?.markdownContent ?? '';
      this.markdown.set(initialMarkdown);
      crepe.editor.action(replaceAll(initialMarkdown, true));
      this.editorMount()
        .nativeElement.querySelector('[contenteditable="true"]')
        ?.setAttribute('aria-label', 'Geschichte schreiben');
      this.editorReady.set(true);
      this.focusSearchMatch();
    } catch (error) {
      const editor = this.editor;
      this.editor = null;
      this.editorError.set('Der Editor konnte nicht gestartet werden.');
      console.error('Failed to initialize the Milkdown editor.', error);
      if (editor) {
        this.destroyMilkdown(editor);
      }
    }
  }

  private queueChapterSave(title: string, markdownContent: string): void {
    const chapter = this.chapter();
    const { projectId, bookId } = this.routeParams;
    if (!chapter || !projectId || !bookId) {
      return;
    }

    const normalizedTitle = title.trim() || chapter.title;
    if (chapter.title === normalizedTitle && chapter.markdownContent === markdownContent) {
      return;
    }

    this.chapterChanges.next({
      projectId,
      bookId,
      chapterId: chapter.id,
      title: normalizedTitle,
      markdownContent,
    });
  }

  private saveChapter(change: ChapterSaveChange) {
    const request: ChapterRequest = {
      title: change.title,
      markdownContent: change.markdownContent,
    };
    const snackBarOptions: MatSnackBarConfig<any> = {
      duration: 2500,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
    };
    return this.chaptersService
      .update(change.projectId, change.bookId, change.chapterId, request)
      .pipe(
        tap((savedChapter) => {
          this.snackBar.open('Kapitel gespeichert', undefined, snackBarOptions);
          if (this.destroyed || this.chapter()?.id !== change.chapterId) {
            return;
          }

          if (this.chapter()?.title !== savedChapter.title) {
            this.chaptersService.publishTitleUpdate({
              id: savedChapter.id,
              bookId: savedChapter.bookId,
              title: savedChapter.title,
              createdAt: savedChapter.createdAt,
              lastEditedAt: savedChapter.lastEditedAt,
            });
          }

          this.chapter.set(savedChapter);
          if (this.chapterTitle().trim() === change.title) {
            this.chapterTitle.set(savedChapter.title);
          }
        }),
        catchError((error: unknown) => {
          console.error('Kapitel konnte nicht gespeichert werden.', error);
          this.snackBar.open('Kapitel konnte nicht gespeichert werden.', 'Schließen', {
            ...snackBarOptions,
            duration: 5000,
          });
          return EMPTY;
        }),
      );
  }

  private replaceEditorMarkdown(markdown: string): void {
    if (this.editorReady() && this.editor) {
      this.editor.editor.action(replaceAll(markdown, true));
    }
  }

  private focusSearchMatch(): void {
    const searchTerm = this.pendingSearchTerm?.trim();
    if (!searchTerm || !this.editorReady() || !this.editor || !this.chapter()) {
      return;
    }

    this.pendingSearchTerm = null;
    this.isRawMarkdown.set(false);
    this.editor.editor.action((context) => {
      const view = context.get(editorViewCtx);
      const normalizedTerm = searchTerm.toLocaleLowerCase();
      const textNodes: Array<{ text: string; position: number }> = [];
      view.state.doc.descendants((node, position) => {
        if (node.isText && node.text) {
          const previousNode = textNodes.at(-1);
          if (previousNode && previousNode.position + previousNode.text.length === position) {
            previousNode.text += node.text;
          } else {
            textNodes.push({ text: node.text, position });
          }
        }
      });

      let match: { from: number; length: number } | null = null;
      for (const { text, position } of textNodes) {
        const index = text.toLocaleLowerCase().indexOf(normalizedTerm);
        if (index >= 0) {
          match = { from: position + index, length: searchTerm.length };
          break;
        }
      }

      if (!match) {
        const chapterTitleInput =
          this.editorMount().nativeElement.parentElement?.querySelector<HTMLInputElement>(
            '.chapter-title-input',
          );
        if (chapterTitleInput?.value.toLocaleLowerCase().includes(normalizedTerm)) {
          chapterTitleInput.scrollIntoView({ block: 'center' });
          chapterTitleInput.focus();
        }
        return;
      }

      view.dispatch(
        view.state.tr
          .setSelection(
            TextSelection.create(view.state.doc, match.from, match.from + match.length),
          )
          .scrollIntoView(),
      );
      view.focus();
    });
  }

  private destroyMilkdown(editor: Crepe): void {
    void editor.destroy().catch((error: unknown) => {
      console.error('Failed to destroy the Milkdown editor.', error);
    });
  }
}
