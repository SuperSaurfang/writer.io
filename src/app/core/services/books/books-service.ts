import type { Observable } from 'rxjs';
import type { Book, BookRequest } from '@app/core/models';

export abstract class BooksService {
  abstract getAll(projectId: string): Observable<readonly Book[]>;

  abstract create(projectId: string, request: BookRequest): Observable<Book>;

  abstract update(
    projectId: string,
    bookId: string,
    request: BookRequest,
  ): Observable<Book>;

  abstract delete(projectId: string, bookId: string): Observable<void>;
}
