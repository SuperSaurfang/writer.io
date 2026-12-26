import { Signal } from "@angular/core";
import { Project } from "@app/core/models";

export type EntityManager<T, TRequest> = {
  readonly current: Signal<T | null>;
  readonly isLoading: Signal<boolean>;
  select(id: string): void;
  create(request: TRequest): void;
  update(id: string, request: TRequest): void;
  delete(id: string): void;
}

export type EntityListManager<T, TRequest> = EntityManager<T, TRequest> & {
    readonly list: Signal<readonly T[]>;
}

export type ManagerDeps = {
    currentProject: Signal<Project | null>
}