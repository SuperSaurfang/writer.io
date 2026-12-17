import type { ChapterSummary } from './chapter.model';

export interface Book {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  createdAt: string;
  lastEditedAt: string;
  chapters: readonly ChapterSummary[];
}

export interface BookRequest {
  title: string;
  description: string | null;
  coverImage: string | null;
}
