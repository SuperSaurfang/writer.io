import type { HttpResponse } from '@angular/common/http';
import type { Observable } from 'rxjs';
import type { BookExportRequest } from '@app/core/models';

export abstract class BookExportsService {
  abstract export(
    projectId: string,
    bookId: string,
    request: BookExportRequest,
  ): Observable<HttpResponse<Blob>>;
}
