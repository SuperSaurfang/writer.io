export interface AiModel {
  id: string;
  provider: string;
  displayName: string;
}

export type AiChatRole = 'user' | 'assistant';

export interface AiChatMessage {
  role: AiChatRole;
  content: string;
}

export interface AiChatRequest {
  model: string;
  messages: readonly AiChatMessage[];
}

export interface AiChatResponse {
  model: string;
  message: string;
}

export type AiSummaryContext =
  | {
      kind: 'chapter';
      projectId: string;
      chapterId: string;
      title: string;
    }
  | {
      kind: 'character';
      projectId: string;
      characterId: string;
      title: string;
    }
  | {
      kind: 'timeline';
      projectId: string;
      title: string;
    };

export type AiAssistantPanelMode = 'chat' | 'summarize';
