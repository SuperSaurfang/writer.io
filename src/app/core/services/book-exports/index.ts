import { BookExportsService } from './book-exports-service';
import { BookExportsServiceImpl } from './book-exports.service';

export { BookExportsService } from './book-exports-service';
export type { BookExportFormat, BookExportRequest } from './book-exports-service';

export function provideBookExportsService() {
  return {
    provide: BookExportsService,
    useClass: BookExportsServiceImpl,
  };
}
