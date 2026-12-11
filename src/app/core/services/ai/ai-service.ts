import type { Observable } from 'rxjs';
import type {
  AiChatMessage,
  AiChatResponse,
  AiModel,
  AiSummaryContext,
} from '@app/core/models';

export abstract class AiService {
  abstract getModels(): Observable<readonly AiModel[]>;

  abstract chat(
    model: string,
    messages: readonly AiChatMessage[],
    context?: AiSummaryContext | null,
  ): Observable<AiChatResponse>;

  abstract summarizeChapter(
    model: string,
    projectId: string,
    chapterId: string,
  ): Observable<AiChatResponse>;

  abstract summarizeCharacter(
    model: string,
    projectId: string,
    characterId: string,
  ): Observable<AiChatResponse>;

  abstract summarizeTimeline(model: string, projectId: string): Observable<AiChatResponse>;
}
