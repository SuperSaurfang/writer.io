import { computed, inject, Injectable } from '@angular/core';
import { BookManager, ProjectContextService } from './project-context-service';
import { BooksService } from '../books';
import { BookRequest } from '@app/core/models';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { ProjectManagerService } from '../project-manager';

@Injectable()
export class ProjectContextServiceImpl extends ProjectContextService{
  private projectManager = inject(ProjectManagerService);
  private bookService = inject(BooksService)

  private readonly booksResource = rxResource({
    params: () => this.currentProject()?.id,
    stream: ({ params: projectId }) =>
      projectId ? this.bookService.getAll(projectId) : of([]),
  });

  private readonly _bookActions: BookManager = {
    list: computed(() => this.booksResource.value() ?? []),
    isLoading: this.booksResource.isLoading,

    create: (request: BookRequest) => {
      const projectId = this.currentProject()?.id;
      if (!projectId) return;

      this.bookService.create(projectId, request).subscribe((newBook) => {
        this.booksResource.update((list) => [...(list ?? []), newBook]);
      });
    },

    update: (bookId: string, request: BookRequest) => {
      this.bookService.update(this.currentProject()?.id!, bookId, request).subscribe((updated) => {
        this.booksResource.update((list) =>
          (list ?? []).map((b) => (b.id === bookId ? updated : b))
        );
      });
    },

    delete: (bookId: string) => {
      this.bookService.delete(this.currentProject()?.id!, bookId).subscribe(() => {
        this.booksResource.update((list) =>
          (list ?? []).filter((b) => b.id !== bookId)
        );
      });
    },
  };
  
  override currentProject = computed(() => this.projectManager.currentProject());

  override get book(): BookManager {
    return this._bookActions;
  }
}
