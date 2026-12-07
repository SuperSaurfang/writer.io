import type { Observable } from 'rxjs';
import { Subject } from 'rxjs';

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
  private readonly chapterTitleUpdates = new Subject<ChapterSummary>();
  readonly chapterTitleUpdates$ = this.chapterTitleUpdates.asObservable();

  publishTitleUpdate(chapter: ChapterSummary): void {
    this.chapterTitleUpdates.next(chapter);
  }

  abstract getById(projectId: string, bookId: string, chapterId: string): Observable<Chapter>;

  abstract create(projectId: string, bookId: string, request: ChapterRequest): Observable<Chapter>;

  abstract update(
    projectId: string,
    bookId: string,
    chapterId: string,
    request: ChapterRequest,
  ): Observable<Chapter>;

  abstract updateTitle(
    projectId: string,
    bookId: string,
    chapterId: string,
    title: string,
  ): Observable<ChapterSummary>;

  abstract delete(projectId: string, bookId: string, chapterId: string): Observable<void>;

  abstract reorder(
    projectId: string,
    bookId: string,
    chapterIds: readonly string[],
  ): Observable<void>;
}
