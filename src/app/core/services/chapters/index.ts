import { ChaptersService } from './chapters-service';
import { ChaptersServiceImpl } from './chapters.service';

export { ChaptersService } from './chapters-service';

export function provideChaptersService() {
  return {
    provide: ChaptersService,
    useClass: ChaptersServiceImpl,
  };
}
