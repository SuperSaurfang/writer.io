export type ProjectSearchResultType = 'chapter' | 'character';

export interface ProjectSearchResult {
  type: ProjectSearchResultType;
  id: string;
  title: string;
  bookId: string | null;
  bookTitle: string | null;
  context: string;
}
