import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatOption } from '@angular/material/core';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSelect } from '@angular/material/select';
import type { MatSelectChange } from '@angular/material/select';
import type {
  AiAssistantPanelMode,
  AiChatMessage,
  AiModel,
  AiSummaryContext,
} from '@app/core/models';
import { AiAssistantWorkspaceService } from '@app/core/services/ai-assistant-workspace';
import { AiService } from '@app/core/services/ai';
import { SideBarToggleService } from '@app/core/services';

const MAX_CHAT_MESSAGE_LENGTH = 20_000;
const MAX_CHAT_HISTORY_LENGTH = 100_000;

@Component({
  selector: 'app-ai-assistant-panel',
  imports: [
    MatButton,
    MatIconButton,
    MatFormField,
    MatIcon,
    MatLabel,
    MatOption,
    MatProgressBar,
    MatSelect,
  ],
  templateUrl: './ai-assistant-panel.component.html',
  styleUrl: './ai-assistant-panel.component.scss',
})
export class AiAssistantPanelComponent {
  private readonly aiService = inject(AiService);
  private readonly workspace = inject(AiAssistantWorkspaceService);
  private readonly sideBarToggleService = inject(SideBarToggleService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly modelsLoaded = signal(false);

  protected readonly panelMode = this.workspace.panelMode;
  protected readonly summaryContext = this.workspace.summaryContext;
  protected readonly models = signal<readonly AiModel[]>([]);
  protected readonly selectedModel = signal('');
  protected readonly isLoadingModels = signal(false);
  protected readonly modelsError = signal<string | null>(null);
  protected readonly chatMessages = signal<readonly AiChatMessage[]>([]);
  protected readonly chatDraft = signal('');
  protected readonly isSendingChat = signal(false);
  protected readonly chatError = signal<string | null>(null);
  protected readonly isSummarizing = signal(false);
  protected readonly summaryError = signal<string | null>(null);
  private readonly summaryResult = signal<{
    context: AiSummaryContext;
    message: string;
  } | null>(null);
  protected readonly summaryMessage = computed(() => {
    const result = this.summaryResult();
    return result && result.context === this.summaryContext() ? result.message : null;
  });
  protected readonly canSendChat = computed(() => {
    const draft = this.chatDraft().trim();
    if (
      !draft ||
      draft.length > MAX_CHAT_MESSAGE_LENGTH ||
      !this.selectedModel() ||
      this.isSendingChat() ||
      this.chatMessages().length >= 49
    ) {
      return false;
    }

    return (
      this.chatMessages().reduce((total, message) => total + message.content.length, 0) +
        draft.length <=
      MAX_CHAT_HISTORY_LENGTH
    );
  });
  protected readonly canSummarize = computed(() => {
    const context = this.summaryContext();
    if (!context || !this.selectedModel() || this.isSummarizing()) {
      return false;
    }

    return context.kind === 'chapter'
      ? Boolean(context.projectId && context.chapterId)
      : context.kind === 'character'
        ? Boolean(context.projectId && context.characterId)
        : Boolean(context.projectId);
  });

  constructor() {
    effect(() => {
      if (this.panelMode() && !this.modelsLoaded() && !this.isLoadingModels()) {
        this.loadModels();
      }
    });
  }

  protected setPanelMode(mode: AiAssistantPanelMode): void {
    this.workspace.setPanelMode(mode);
  }

  protected closePanel(): void {
    this.workspace.closePanel();
    this.sideBarToggleService.setSideBarOpen('right', false);
  }

  protected selectModel(event: MatSelectChange): void {
    this.selectedModel.set(event.value);
  }

  protected updateChatDraft(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) {
      this.chatDraft.set(event.target.value);
      this.chatError.set(null);
    }
  }

  protected sendChatMessage(event: SubmitEvent): void {
    event.preventDefault();
    const content = this.chatDraft().trim();
    if (!content || !this.canSendChat()) {
      return;
    }

    const messages = [...this.chatMessages(), { role: 'user' as const, content }];
    const model = this.selectedModel();
    this.chatError.set(null);
    this.chatMessages.set(messages);
    this.chatDraft.set('');
    this.isSendingChat.set(true);
    this.aiService
      .chat(model, messages, this.summaryContext())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.chatMessages.update((currentMessages) => [
            ...currentMessages,
            { role: 'assistant', content: response.message },
          ]);
          this.isSendingChat.set(false);
        },
        error: (error: unknown) => {
          this.chatError.set(this.toUserMessage(error, 'Die Nachricht konnte nicht gesendet werden.'));
          this.isSendingChat.set(false);
        },
      });
  }

  protected clearChat(): void {
    this.chatMessages.set([]);
    this.chatError.set(null);
  }

  protected summarize(): void {
    const context = this.summaryContext();
    const model = this.selectedModel();
    if (!context || !model || !this.canSummarize()) {
      return;
    }

    this.summaryError.set(null);
    this.summaryResult.set(null);
    this.isSummarizing.set(true);
    const summaryRequest = context.kind === 'chapter'
      ? this.aiService.summarizeChapter(model, context.projectId, context.chapterId)
      : context.kind === 'character'
        ? this.aiService.summarizeCharacter(model, context.projectId, context.characterId)
        : this.aiService.summarizeTimeline(model, context.projectId);
    summaryRequest
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (this.summaryContext() === context) {
            this.summaryResult.set({ context, message: response.message });
          }
          this.isSummarizing.set(false);
        },
        error: (error: unknown) => {
          this.summaryError.set(
            this.toUserMessage(error, 'Der Inhalt konnte nicht zusammengefasst werden.'),
          );
          this.isSummarizing.set(false);
        },
      });
  }

  protected retryLoadModels(): void {
    this.modelsLoaded.set(false);
    this.modelsError.set(null);
  }

  protected contextKindLabel(context: AiSummaryContext): string {
    switch (context.kind) {
      case 'chapter':
        return 'Kapitel';
      case 'character':
        return 'Charakterprofil';
      case 'timeline':
        return 'Timeline';
    }
  }

  private loadModels(): void {
    this.modelsLoaded.set(true);
    this.isLoadingModels.set(true);
    this.modelsError.set(null);
    this.aiService
      .getModels()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (models) => {
          this.models.set(models);
          if (!models.some((model) => model.id === this.selectedModel())) {
            this.selectedModel.set(models[0]?.id ?? '');
          }
          this.isLoadingModels.set(false);
        },
        error: (error: unknown) => {
          this.modelsError.set(
            this.toUserMessage(error, 'Die verfügbaren KI-Modelle konnten nicht geladen werden.'),
          );
          this.isLoadingModels.set(false);
        },
      });
  }

  private toUserMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Der Backend-Server ist nicht erreichbar.';
      }
      if (error.status === 503) {
        return 'Der KI-Dienst ist momentan nicht verfügbar.';
      }
      const problem = error.error;
      if (typeof problem === 'object' && problem !== null) {
        if ('detail' in problem && typeof problem.detail === 'string') {
          return problem.detail;
        }
        if ('title' in problem && typeof problem.title === 'string') {
          return problem.title;
        }
      }
    }
    return fallback;
  }
}
