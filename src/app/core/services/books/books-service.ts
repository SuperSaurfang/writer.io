import type { Observable } from 'rxjs';

export interface Book {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  createdAt: string;
  lastEditedAt: string;
}

export interface CreateBookRequest {
  title: string;
  description: string | null;
}

export abstract class BooksService {
  abstract getAll(projectId: string): Observable<readonly Book[]>;

  abstract create(projectId: string, request: CreateBookRequest): Observable<Book>;
}
