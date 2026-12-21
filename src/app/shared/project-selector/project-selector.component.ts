import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatMenu, MatMenuTrigger, MatMenuItem } from '@angular/material/menu';
import { Project } from '@app/core/models';
import { ProjectSessionService, ProjectsService } from '@app/core/services';
import { MatDivider } from '@angular/material/divider';
import { CreateProjectDialog } from '@app/features/projects/create-project-dialog';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-project-selector',
  templateUrl: './project-selector.component.html',
  styleUrls: ['./project-selector.component.scss'],
  imports: [MatIcon, MatIconButton, MatMenu, MatMenuItem, MatMenuTrigger, MatDivider]
})
export class ProjectSelectorComponent implements OnInit {
  private projectService = inject(ProjectsService);
  private projectSession = inject(ProjectSessionService);
  private dialog = inject(MatDialog);
  projects = signal<Project[]>([]);

  currentProject = computed(() => {
    const state = this.projectSession.state();
    return this.projects().find((p) => p.id === state.projectId);
  });

  ngOnInit(): void {
    this.projectService.getAll().subscribe((projects) => {
      this.projects.set(projects);
    });
  }

  openProject(projectId: string) {
    this.projectSession.activateProject(projectId);
  }

  openCreateProjectDialog() {
    this.dialog
      .open<CreateProjectDialog, void, Project>(CreateProjectDialog, {
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((project) => {
        if (project) {
          this.projects.update((projects) => [project, ...projects]);
        }
      });
  }
}
