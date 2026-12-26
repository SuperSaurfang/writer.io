import { computed, ResourceRef, signal, Signal, WritableSignal } from '@angular/core';
import { Project } from '@app/core/models';
import { Observable } from 'rxjs';

export type EntityManager<T, TRequest> = {
  readonly current: Signal<T | null>;
  readonly isLoading: Signal<boolean>;
  select(id: string): void;
  clear(): void
  create(request: TRequest): void;
  update(id: string, request: TRequest): void;
  delete(id: string): void;
};

export type EntityListManager<T, TRequest> = EntityManager<T, TRequest> & {
  readonly list: Signal<readonly T[]>;
};

export type ManagerDeps = {
  currentProject: Signal<Project | null>;
};

type EntityManagerDeps<T extends { readonly id: string }, TRequest> = ManagerDeps & {
  api: {
    create(projectId: string, request: TRequest): Observable<T | null>;
    update(projectId: string, id: string, request: TRequest): Observable<T | null>;
    delete(projectId: string, id: string): Observable<void>;
  };
  readonly currentResource?: ResourceRef<T  | null | undefined>
  readonly selectedId: WritableSignal<string | null>
  readonly stateUpdater: EntityStateUpdater<T>;
  readonly messages?: {
    readonly created?: string;
    readonly createError?: string;
    readonly updated?: string;
    readonly updateError?: string;
    readonly deleted?: string;
    readonly deleteError?: string;
  };
};

type EntityListManagerDeps<T extends { readonly id: string }, TRequest> = EntityManagerDeps<T, TRequest> & {
    currentListResource: ResourceRef<readonly T[] | undefined>
}

export type EntityStateUpdater<T> = {
  readonly onCreated: (item: T) => void;
  readonly onUpdated: (item: T) => void;
  readonly onDeleted: (id: string) => void;
};

export function createEntityManager<T extends { readonly id: string }, TRequest>(deps: EntityManagerDeps<T, TRequest>): EntityManager<T, TRequest> {
    const {currentProject, api, currentResource, selectedId, stateUpdater } = deps

  return {
    current: computed(() => currentResource?.value() ?? null),
    isLoading: currentResource?.isLoading ?? signal(false),
    
    select: (id: string) => {
      selectedId.set(id);
    },

    clear: () => {
      selectedId.set(null)
    },
    
    create: (request: TRequest) => {
        const projectId = currentProject()?.id;
        if (!projectId) return;
        
        api.create(projectId, request).subscribe((result) => {
          if(!result) return

          selectedId.set(result.id);
          stateUpdater.onCreated(result)
        })
    },

    update: (id: string, request: TRequest) => {
        const projectId = currentProject()?.id;
        if (!projectId) return;

        api.update(projectId, id, request).subscribe((result) => {
          if (!result) return

          selectedId.set(result?.id);
          stateUpdater.onUpdated(result)
        })
    },

    delete: (id: string) => {
        const projectId = currentProject()?.id;
        if (!projectId) return;

        api.delete(projectId, id).subscribe(() => {
          if(selectedId() === id) {
            selectedId.set(null);
          }

          stateUpdater.onDeleted(id);
        })
    },
  };
}

export function createEnityListManager<T extends { readonly id: string }, TRequest>(deps: EntityListManagerDeps<T, TRequest>): EntityListManager<T, TRequest> {
  const { currentListResource, selectedId } = deps;

  return {
    ...createEntityManager(deps),
    isLoading: currentListResource.isLoading,
    current: computed(() => {
        const currentList = currentListResource.value() ?? [];
        return currentList.find((c) => c.id === selectedId()) ?? null;
    }),
    list: computed(() => currentListResource.value() ?? []),
    
    clear: () => {
      selectedId.set(null);
    }
  };
}

export function singleResourceUpdater<T extends { readonly id: string }>(
  resource: ResourceRef<T | null | undefined>,
  selectedId: Signal<string | null>,
): EntityStateUpdater<T> {
  return {
    onCreated: (item) => resource.set(item),
    onUpdated: (item) => resource.set(item),
    onDeleted: (id) => {
      if (selectedId() === id) resource.set(undefined);
    },
  };
}

export function listResourceUpdater<T extends { readonly id: string }>(
  resource: ResourceRef<readonly T[] | undefined>,
): EntityStateUpdater<T> {
  return {
    onCreated: (item) => resource.update((list) => [...(list ?? []), item]),
    onUpdated: (item) => resource.update((list) => (list ?? []).map((x) => (x.id === item.id ? item : x))),
    onDeleted: (id) => resource.update((list) => (list ?? []).filter((x) => x.id !== id)),
  };
}
