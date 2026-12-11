import { AiService } from './ai-service';
import { AiServiceImpl } from './ai.service';

export { AiService } from './ai-service';

export function provideAiService() {
  return {
    provide: AiService,
    useClass: AiServiceImpl,
  };
}
