import type { Signal } from '@angular/core';
import type { AiAssistantPanelMode, AiSummaryContext } from '@app/core/models';

export abstract class AiAssistantWorkspaceService {
  abstract readonly panelMode: Signal<AiAssistantPanelMode | null>;
  abstract readonly summaryContext: Signal<AiSummaryContext | null>;

  abstract setPanelMode(mode: AiAssistantPanelMode): void;
  abstract closePanel(): void;
  abstract setSummaryContext(context: AiSummaryContext): void;
  abstract clearSummaryContext(kind?: AiSummaryContext['kind']): void;
}