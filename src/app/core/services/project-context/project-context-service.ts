import { Signal } from "@angular/core";
import { Book, BookRequest, Project } from "@app/core/models";

export type BookManager = {
    readonly list: Signal<readonly Book[]>;
    readonly isLoading: Signal<boolean>;
    create(request: BookRequest): void
    update(bookId: string, request: BookRequest): void
    delete(bookId: string): void
}

export abstract class ProjectContextService {
    abstract currentProject: Signal<Project | null>;

    abstract get book(): BookManager;
}