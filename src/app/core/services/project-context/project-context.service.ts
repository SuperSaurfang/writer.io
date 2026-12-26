import { computed, inject, Injectable } from '@angular/core';
import { ProjectContextService } from './project-context-service';
import { ProjectManagerService } from '@app/core/services';
import {
  BookManager,
  CharacterManager,
  createBookManager,
  createCharacterManager,
  createNotesManager,
  createRelationMapManager,
  createTimeLineManager,
  createWorldBuilderManager,
  NotesManager,
  RelationMapManager,
  TimelineManager,
  WorldBuilderManager,
} from './entity-manager';

@Injectable()
export class ProjectContextServiceImpl extends ProjectContextService {
  private projectManager = inject(ProjectManagerService);
  override currentProject = computed(() => this.projectManager.currentProject());

  private readonly bookManager = createBookManager({
    currentProject: this.currentProject,
  });

  private readonly relationMapManager = createRelationMapManager({
    currentProject: this.currentProject,
  });

  private readonly characterManager = createCharacterManager({
    currentProject: this.currentProject,
  });

  private readonly timelineManager = createTimeLineManager({
    currentProject: this.currentProject,
  });

  private readonly notesManager = createNotesManager({
    currentProject: this.currentProject,
  });

  private readonly worldBuilderManager = createWorldBuilderManager({
    currentProject: this.currentProject,
  });

  override get book(): BookManager {
    return this.bookManager;
  }

  override get character(): CharacterManager {
    return this.characterManager;
  }

  override get relationMap(): RelationMapManager {
    return this.relationMapManager;
  }

  override get timeline(): TimelineManager {
    return this.timelineManager;
  }

  override get notes(): NotesManager {
    return this.notesManager;
  }

  override get worldBuilder(): WorldBuilderManager {
    return this.worldBuilderManager;
  }
}
