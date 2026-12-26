import { computed, inject, Injectable } from '@angular/core';
import { ProjectContextService } from './project-context-service';
import { ProjectManagerService } from '@app/core/services';
import {
  createBookManager,
  createCharacterManager,
  createNotesManager,
  createRelationMapManager,
  createTimeLineManager,
  createWorldBuilderManager,
  ManagerDeps,
} from './entity-manager';

@Injectable()
export class ProjectContextServiceImpl extends ProjectContextService {
  private projectManager = inject(ProjectManagerService);
  override currentProject = computed(() => this.projectManager.currentProject());

  private readonly deps: ManagerDeps = {
    currentProject: this.currentProject,
  };

  override book = createBookManager(this.deps);

  override character = createCharacterManager(this.deps);

  override relationMap = createRelationMapManager(this.deps);

  override timeline = createTimeLineManager(this.deps);

  override notes = createNotesManager(this.deps);

  override worldBuilder = createWorldBuilderManager(this.deps);
}
