import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { ChaptersService, provideSideBarToggleService } from '@app/core/services';
import type { Chapter, ChapterRequest } from '@app/core/models';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { StoryEditor } from './story-editor';

vi.mock('@milkdown/crepe', () => {
  class CrepeMock {
    readonly editor = { action: (_command: unknown) => undefined };

    constructor(_options: unknown) {}

    on(
      listener: (api: {
        markdownUpdated: (callback: (context: unknown, markdown: string) => void) => void;
      }) => void,
    ): void {
      listener({ markdownUpdated: () => undefined });
    }

    create(): Promise<void> {
      return Promise.resolve();
    }

    destroy(): Promise<void> {
      return Promise.resolve();
    }

    getMarkdown(): string {
      return '# Manuscript heading\n\nChapter content.';
    }
  }

  return {
    Crepe: CrepeMock,
    CrepeFeature: { Placeholder: 'placeholder' },
  };
});

describe('StoryEditor', () => {
  const chapter: Chapter = {
    id: 'chapter-id',
    bookId: 'book-id',
    title: 'The Arrival',
    markdownContent: '# An independent manuscript heading\n\nOriginal content.',
    createdAt: '2026-01-01T10:00:00Z',
    lastEditedAt: '2026-01-01T10:00:00Z',
  };
  let fixture: ComponentFixture<StoryEditor>;
  let updateChapter: ReturnType<typeof vi.fn>;
  let publishTitleUpdate: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    publishTitleUpdate = vi.fn();
    updateChapter = vi.fn(
      (_projectId: string, _bookId: string, _chapterId: string, request: ChapterRequest) =>
        of({
          ...chapter,
          ...request,
          lastEditedAt: '2026-01-01T10:01:00Z',
        }),
    );

    await TestBed.configureTestingModule({
      imports: [StoryEditor],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(
              convertToParamMap({
                projectId: 'project-id',
                bookId: 'book-id',
                chapterId: 'chapter-id',
              }),
            ),
            queryParamMap: of(convertToParamMap({})),
          },
        },
        {
          provide: ChaptersService,
          useValue: {
            getById: () => of(chapter),
            create: () => of(chapter),
            update: updateChapter,
            publishTitleUpdate,
          },
        },
        provideSideBarToggleService(),
      ],
    }).compileComponents();

    vi.spyOn(TestBed.inject(MatSnackBar), 'open');
    fixture = TestBed.createComponent(StoryEditor);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('shows the saved chapter title in an editable field', () => {
    const titleInput = fixture.nativeElement.querySelector(
      '.chapter-title-input',
    ) as HTMLInputElement;

    expect(titleInput.value).toBe('The Arrival');
  });

  it('autosaves the chapter title with the current Markdown', async () => {
    const titleInput = fixture.nativeElement.querySelector(
      '.chapter-title-input',
    ) as HTMLInputElement;
    titleInput.value = 'Die blaue Erlösung';
    titleInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    await new Promise((resolve) => setTimeout(resolve, 850));
    fixture.detectChanges();

    expect(updateChapter).toHaveBeenCalledWith('project-id', 'book-id', 'chapter-id', {
      title: 'Die blaue Erlösung',
      markdownContent: chapter.markdownContent,
    });
    expect(publishTitleUpdate).toHaveBeenCalledWith({
      id: 'chapter-id',
      bookId: 'book-id',
      title: 'Die blaue Erlösung',
      createdAt: chapter.createdAt,
      lastEditedAt: '2026-01-01T10:01:00Z',
    });
  });

  it('hides the first Markdown heading in the editor when it matches the chapter title', () => {
    const editorContent = fixture.nativeElement.querySelector('.editor-content') as HTMLElement;
    expect(editorContent.classList.contains('has-matching-chapter-heading')).toBe(false);

    const titleInput = fixture.nativeElement.querySelector(
      '.chapter-title-input',
    ) as HTMLInputElement;
    titleInput.value = 'An independent manuscript heading';
    titleInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(editorContent.classList.contains('has-matching-chapter-heading')).toBe(true);
  });

  it('autosaves Markdown without replacing the chapter metadata title', async () => {
    const modeToggle = fixture.nativeElement.querySelector('.mode-toggle') as HTMLButtonElement;
    expect(modeToggle.getAttribute('aria-label')).toBe('Zur Markdown-Ansicht wechseln');
    modeToggle.click();
    fixture.detectChanges();
    expect(modeToggle.getAttribute('aria-label')).toBe('Zur Editoransicht wechseln');

    await new Promise((resolve) => setTimeout(resolve, 850));
    fixture.detectChanges();

    expect(updateChapter).toHaveBeenCalledWith('project-id', 'book-id', 'chapter-id', {
      title: 'The Arrival',
      markdownContent: '# Manuscript heading\n\nChapter content.',
    });
    expect(TestBed.inject(MatSnackBar).open).toHaveBeenCalledWith(
      'Kapitel gespeichert',
      undefined,
      {
        duration: 2500,
        horizontalPosition: 'right',
        verticalPosition: 'bottom',
      },
    );
  });

  it('flushes pending Markdown when the editor is destroyed', () => {
    const modeToggle = fixture.nativeElement.querySelector('.mode-toggle') as HTMLButtonElement;
    modeToggle.click();
    fixture.detectChanges();

    fixture.destroy();

    expect(updateChapter).toHaveBeenCalledWith('project-id', 'book-id', 'chapter-id', {
      title: 'The Arrival',
      markdownContent: '# Manuscript heading\n\nChapter content.',
    });
    expect(TestBed.inject(MatSnackBar).open).toHaveBeenCalledWith(
      'Kapitel gespeichert',
      undefined,
      {
        duration: 2500,
        horizontalPosition: 'right',
        verticalPosition: 'bottom',
      },
    );
  });
});
