import { Injectable, signal } from '@angular/core';
import { ProjectSessionService } from './project-session-service';
import type { ProjectSessionState } from './project-session-service';

const STORAGE_KEY = 'writer.project-session';

@Injectable()
export class ProjectSessionServiceImpl extends ProjectSessionService {
  private readonly initialState = this.readState();
  private readonly stateSignal = signal<ProjectSessionState>(this.initialState);

  override readonly state = this.stateSignal.asReadonly();

  override activateProject(projectId: string): void {
    if (this.state().projectId === projectId) {
      return;
    }

    this.updateState({
      projectId,
      bookId: null,
      chapterId: null,
      characterId: null,
    });
    this.persist();
  }

  override selectChapter(bookId: string, chapterId: string): void {
    this.updateState({ bookId, chapterId });
    this.persist();
  }

  override clearChapter(): void {
    this.updateState({ bookId: null, chapterId: null });
    this.persist();
  }

  override selectCharacter(characterId: string): void {
    this.updateState({ characterId });
    this.persist();
  }

  override clearCharacter(): void {
    this.updateState({ characterId: null });
    this.persist();
  }

  private updateState(update: Partial<ProjectSessionState>): void {
    this.stateSignal.update((state) => ({ ...state, ...update }));
  }

  private readState(): ProjectSessionState {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const state = JSON.parse(stored) as Partial<ProjectSessionState>;
        return {
          projectId: state.projectId ?? null,
          bookId: state.bookId ?? null,
          chapterId: state.chapterId ?? null,
          characterId: state.characterId ?? null,
        };
      }
    } catch {
      // Session storage can be unavailable (for example, in privacy-restricted contexts).
    }

    return { projectId: null, bookId: null, chapterId: null, characterId: null };
  }

  private persist(): void {
    try {
      const state = this.state();
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state),
      );
    } catch {
      // The in-memory session remains usable if session storage is unavailable.
    }
  }
}
