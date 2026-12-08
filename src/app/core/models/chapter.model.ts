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
