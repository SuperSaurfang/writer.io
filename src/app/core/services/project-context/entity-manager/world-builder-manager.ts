import { signal } from "@angular/core";
import { EntityManager, ManagerDeps } from "./entity-manager";

export type WorldBuilderManager = EntityManager<{}, {}>

type WorldBuilderManagerDeps = ManagerDeps;

export function createWorldBuilderManager(deps: WorldBuilderManagerDeps): WorldBuilderManager {
    return {
        current: signal(null),
        isLoading: signal(false),
        clear: () => {},
        select: (worldBuilderId: string) => {},
        create: (request: {}) => {},
        update: (worldBuilderId: string, request: {}) => {},
        delete: (worldBuilderId: string) => {}
    }
}