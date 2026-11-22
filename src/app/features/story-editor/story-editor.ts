import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Crepe, CrepeFeature } from '@milkdown/crepe';
import { replaceAll } from '@milkdown/kit/utils';
import { SideBarToggleService } from '@app/core/services';

@Component({
  selector: 'app-story-editor',
  imports: [MatIcon],
  templateUrl: './story-editor.html',
  styleUrl: './story-editor.scss',
})
export class StoryEditor implements OnInit, OnDestroy {
  private readonly editorMount = viewChild.required<ElementRef<HTMLDivElement>>('editorMount');
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private editor: Crepe | null = null;
  private editorInitialized = false;
  private destroyed = false;

  readonly markdown = signal('');
  readonly isRawMarkdown = signal(false);
  readonly editorReady = signal(false);
  readonly editorError = signal<string | null>(null);

  constructor() {
    afterNextRender(() => {
      void this.initializeEditor();
    });
  }

  ngOnInit(): void {
    this.sideBarToggleService.setSideBarOpen('left', true);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.editorInitialized && this.editor) {
      this.destroyMilkdown(this.editor);
      this.editor = null;
    }
  }

  toggleEditorMode(): void {
    if (!this.editorReady() || !this.editor) {
      return;
    }

    if (this.isRawMarkdown()) {
      this.editor.editor.action(replaceAll(this.markdown(), true));
      this.isRawMarkdown.set(false);
      return;
    }

    this.markdown.set(this.editor.getMarkdown());
    this.isRawMarkdown.set(true);
  }

  updateMarkdown(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) {
      this.markdown.set(event.target.value);
    }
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
        listener.markdownUpdated((_context, markdown) => this.markdown.set(markdown));
      });

      await crepe.create();
      this.editorInitialized = true;

      if (this.destroyed) {
        this.destroyMilkdown(crepe);
        this.editor = null;
        return;
      }

      this.editorMount().nativeElement
        .querySelector('[contenteditable="true"]')
        ?.setAttribute('aria-label', 'Geschichte schreiben');
      this.editorReady.set(true);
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

  private destroyMilkdown(editor: Crepe): void {
    void editor.destroy().catch((error: unknown) => {
      console.error('Failed to destroy the Milkdown editor.', error);
    });
  }
}
