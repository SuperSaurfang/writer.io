import { Injectable, signal } from '@angular/core';
import type { AiAssistantPanelMode, AiSummaryContext } from '@app/core/models';
import { AiAssistantWorkspaceService } from './ai-assistant-workspace-service';

@Injectable()
export class AiAssistantWorkspaceServiceImpl extends AiAssistantWorkspaceService {
  override readonly panelMode = signal<AiAssistantPanelMode | null>(null);
  override readonly summaryContext = signal<AiSummaryContext | null>(null);

  override setPanelMode(mode: AiAssistantPanelMode): void {
    this.panelMode.set(mode);
  }

  override closePanel(): void {
    this.panelMode.set(null);
  }

  override setSummaryContext(context: AiSummaryContext): void {
    this.summaryContext.set(context);
  }

  override clearSummaryContext(kind?: AiSummaryContext['kind']): void {
    const currentContext = this.summaryContext();
    if (!kind || currentContext?.kind === kind) {
      this.summaryContext.set(null);
    }
  }
}
