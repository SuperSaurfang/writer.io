import type { Observable } from 'rxjs';
import type { ChapterSummary } from '../chapters/chapters-service';

export interface Book {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  createdAt: string;
  lastEditedAt: string;
  chapters: readonly ChapterSummary[];
}

export interface BookRequest {
  title: string;
  description: string | null;
}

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
