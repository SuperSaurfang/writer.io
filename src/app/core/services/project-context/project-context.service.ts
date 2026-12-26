import { computed, inject, Injectable } from '@angular/core';
import { ProjectContextService } from './project-context-service';
import { ProjectManagerService } from '@app/core/services';
import { BookManager, CharacterManager, createBookManager, createCharacterManager, createRelationMapManager, RelationMapManager } from './entity-manager';

@Injectable()
export class ProjectContextServiceImpl extends ProjectContextService {
  private projectManager = inject(ProjectManagerService);
  override currentProject = computed(() => this.projectManager.currentProject());

  private readonly bookManager = createBookManager({
    currentProject: this.currentProject
  });

  // private readonly relationMapManager = createRelationMapManager({
  //   currentProject: this.currentProject
  // });

  // private readonly characterManager = createCharacterManager({
  //   currentProject: this.currentProject
  // });

  override get book(): BookManager {
    return this.bookManager;
  }

  override get character(): CharacterManager {
    throw new Error('Method not implemented.');
  }

  override get relationMap(): RelationMapManager {
    throw new Error('Method not implemented.');
  }
}
