import type { HttpResponse } from '@angular/common/http';
import type { Observable } from 'rxjs';

export type BookExportFormat = 'pdf' | 'docx';

export interface BookExportRequest {
  format: BookExportFormat;
  chapterIds: readonly string[];
  options: {
    titlePage: boolean;
    includeTableOfContents: boolean;
    chapterStartOnNewPage: boolean;
  };
  fileName: string;
}

export abstract class BookExportsService {
  abstract export(
    projectId: string,
    bookId: string,
    request: BookExportRequest,
  ): Observable<HttpResponse<Blob>>;
}
