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
