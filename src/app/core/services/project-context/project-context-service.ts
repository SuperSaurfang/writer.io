import { Signal } from "@angular/core";
import { Book, BookRequest, ChapterRequest, Chapter, Project } from "@app/core/models";

export type ChapterManager = {
    readonly current: Signal<Chapter | null>;
    readonly isLoading: Signal<boolean>;
    select(chapterId: string): void;
    create(request: ChapterRequest): void
    update(chapterId: string, request: ChapterRequest): void
    reorder(chapterIds: readonly string[]): void
    delete(chapterId: string): void
}


export type BookManager = {
    readonly list: Signal<readonly Book[]>;
    readonly current: Signal<Book | null>;
    readonly isLoading: Signal<boolean>;
    readonly chapter: ChapterManager
    select(bookId: string): void
    create(request: BookRequest): void
    update(bookId: string, request: BookRequest): void
    delete(bookId: string): void
}

export abstract class ProjectContextService {
    abstract currentProject: Signal<Project | null>;

    abstract get book(): BookManager;
}