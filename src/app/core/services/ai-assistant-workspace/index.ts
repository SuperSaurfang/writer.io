import { AiAssistantWorkspaceService } from './ai-assistant-workspace-service';
import { AiAssistantWorkspaceServiceImpl } from './ai-assistant-workspace.service';

export * from './ai-assistant-workspace-service';

export function provideAiAssistantWorkspaceService() {
  return {
    provide: AiAssistantWorkspaceService,
    useClass: AiAssistantWorkspaceServiceImpl,
  };
}
