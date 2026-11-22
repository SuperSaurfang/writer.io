import type { Observable } from 'rxjs';

export interface ChapterSummary {
  id: string;
  bookId: string;
  title: string;
  createdAt: string;
  lastEditedAt: string;
}

export interface Chapter extends ChapterSummary {
  markdownContent: string;
}

export interface ChapterRequest {
  title: string;
  markdownContent: string;
}

export abstract class ChaptersService {
  abstract getById(projectId: string, bookId: string, chapterId: string): Observable<Chapter>;

  abstract create(
    projectId: string,
    bookId: string,
    request: ChapterRequest,
  ): Observable<Chapter>;

  abstract update(
    projectId: string,
    bookId: string,
    chapterId: string,
    request: ChapterRequest,
  ): Observable<Chapter>;
}
