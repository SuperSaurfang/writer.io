import type { Signal } from '@angular/core';

export type ProjectSessionState = {
  projectId: string | null;
  bookId: string | null;
  chapterId: string | null;
  characterId: string | null;
};

export abstract class ProjectSessionService {
  abstract readonly state: Signal<ProjectSessionState>;

  abstract activateProject(projectId: string): void;
  abstract selectChapter(bookId: string, chapterId: string): void;
  abstract clearChapter(): void;
  abstract selectCharacter(characterId: string): void;
  abstract clearCharacter(): void;
}
