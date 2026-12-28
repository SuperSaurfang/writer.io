import { Component, computed, DestroyRef, effect, ElementRef, inject, linkedSignal, OnInit, signal, untracked, viewChild } from '@angular/core';
import { MatMiniFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import type { MatSelectChange } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { ProjectContextService, SideBarToggleService } from '@app/core/services';
import { AiAssistantWorkspaceService } from '@app/core/services/ai-assistant-workspace';
import { Crepe, CrepeFeature } from '@milkdown/crepe';
import { replaceAll } from '@milkdown/kit/utils';
import { LanguageOption, EditorAction, FloatingActionGroupComponent, LanguageSelectorComponent } from '@app/shared';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';

const SPELLCHECK_LANGUAGE_STORAGE_KEY = 'writer.story-editor.spellcheck-language';
const DEFAULT_SPELLCHECK_LANGUAGE = 'de-DE';

function readSpellcheckLanguage(): string {
  try {
    return localStorage.getItem(SPELLCHECK_LANGUAGE_STORAGE_KEY) ?? DEFAULT_SPELLCHECK_LANGUAGE;
  } catch {
    return DEFAULT_SPELLCHECK_LANGUAGE;
  }
}

type ActiveView = 'editor' | 'chapter-planer';



@Component({
  selector: 'app-story-editor',
  imports: [MatMiniFabButton, MatIcon, MatTooltip, MatButtonToggleGroup, MatButtonToggle, FormsModule, FloatingActionGroupComponent, LanguageSelectorComponent],
  templateUrl: './story-editor.html',
  styleUrl: './story-editor.scss',
})
export class StoryEditor implements OnInit {
  private readonly editorMount = viewChild<ElementRef<HTMLDivElement>>('editorMount');

  private ctx = inject(ProjectContextService);
  private aiAssistantWorkspace = inject(AiAssistantWorkspaceService);
  private sideBarToggleService = inject(SideBarToggleService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly editorActions = computed<readonly EditorAction[]>(() => [
    {
      id: 'markdown',
      icon: this.isRawMarkdown() ? 'edit_note' : 'code',
      label: this.isRawMarkdown() ? 'Zur Editoransicht wechseln' : 'Zur Markdown-Ansicht wechseln',
      onClick: () => this.toggleEditorMode(),
    },
    {
      id: 'history',
      icon: 'history',
      label: 'Änderungen anzeigen',
      disabled: true,
      onClick: () => {},
    },
    {
      id: 'zen',
      icon: this.isZenMode() ? 'fullscreen_exit' : 'fullscreen',
      label: this.isZenMode() ? 'Zen Modus verlassen' : 'Zum Zen Modus wechseln',
      disabled: true,
      onClick: () => this.toggleZenMode(),
    },
  ]);

  isRawMarkdown = signal(true);
  isZenMode = signal(false);
  activeView = signal<ActiveView>('editor');
  selectedLanguage = signal<LanguageOption>({ code: 'de-DE', label: 'Deutsch' });
  chapter = this.ctx.book.chapter.current;
  title = linkedSignal(() => this.chapter()?.title);
  markdown = linkedSignal(() => this.chapter()?.markdownContent ?? '');
  readonly spellcheckLanguage = signal(readSpellcheckLanguage());

  private crepe: Crepe | undefined;
  private editorReady = signal(false);
  private saveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect((cleanup) => {
      const project = this.ctx.currentProject();
      const chapter = this.chapter();

      if (!project || !chapter) {
        this.aiAssistantWorkspace.clearSummaryContext('chapter');
        return;
      }

      this.aiAssistantWorkspace.setSummaryContext({
        kind: 'chapter',
        projectId: project.id,
        chapterId: chapter.id,
        title: chapter!.title,
      });

      cleanup(() => {
        this.aiAssistantWorkspace.clearSummaryContext('chapter');
      });
    });

    this.destroyRef.onDestroy(() => {
      if (this.saveTimer) clearTimeout(this.saveTimer);
      void this.crepe?.destroy();
    });

    effect(() => {
      const mount = this.editorMount()?.nativeElement;
      if (!mount) {
        if (this.crepe) {
          void this.crepe.destroy();
          this.crepe = undefined;
          this.editorReady.set(false);
        }
        return;
      }

      if (!this.crepe) {
        untracked(() => void this.initMilkdown(mount));
      }
    });

    effect(() => {
      if (!this.editorReady() || !this.crepe) return;

      const currentText = this.markdown();
      if (this.crepe.getMarkdown() !== currentText) {
        this.crepe.editor.action(replaceAll(currentText));
        this.editorMount()?.nativeElement.scrollTo({ top: 0 });
      }
    });
  }

  ngOnInit(): void {
    this.sideBarToggleService.toggleSideBar('left', 'books', true);
  }

  toggleEditorMode() {
    this.isRawMarkdown.update((current) => !current);
  }

  toggleZenMode() {
    this.isZenMode.update((current) => !current);
  }

  updateSpellcheckLanguage(event: MatSelectChange): void {
    const language = event.value as string;
    this.spellcheckLanguage.set(language);
    try {
      localStorage.setItem(SPELLCHECK_LANGUAGE_STORAGE_KEY, language);
    } catch {
      // The selected language remains active for this session.
    }
  }

  queueChapterSave(): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }

    this.saveTimer = setTimeout(() => {
      this.saveChapter();
    }, 800);
  }

  protected saveChapter(): void {
    const chapter = this.ctx.book.chapter.current();
    if (!chapter) return;

    const title = this.title()?.trim();
    const content = this.markdown();

    if (title === chapter.title && content === (chapter.markdownContent ?? '')) {
      return;
    }

    this.ctx.book.chapter.update(chapter.id, {
      title: title || chapter.title,
      markdownContent: content,
    });
  }

  private async initMilkdown(mount: Node) {
    this.crepe = new Crepe({
      root: mount,
      defaultValue: this.markdown(),
      featureConfigs: {
        [CrepeFeature.Placeholder]: {
          text: 'Schreibe hier deine Geschichte...',
          mode: 'doc',
        },
      },
    });

    this.crepe.on((listener) => {
      listener.markdownUpdated((_context, markdown) => {
        this.markdown.set(markdown);
        this.queueChapterSave();
      });
    });

    await this.crepe.create();
    this.editorReady.set(true);
  }
}
