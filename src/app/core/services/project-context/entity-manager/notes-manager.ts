import { signal } from "@angular/core";
import { EntityListManager, ManagerDeps } from "./entity-manager";

export type NotesManager = EntityListManager<{}, {}>;

type NotesManagerDeps = ManagerDeps;

export function createNotesManager(deps: NotesManagerDeps): NotesManager {
    return {
        list: signal([]),
        current: signal(null),
        clear: () => {},
        isLoading: signal(false),
        select: (worldBuilderId: string) => {},
        create: (request: {}) => {},
        update: (worldBuilderId: string, request: {}) => {},
        delete: (worldBuilderId: string) => {}
    }
}