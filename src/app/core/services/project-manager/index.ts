import { ProjectManagerService } from "./project-manager-service"
import { ProjectManagerServiceImpl } from "./project-manager.service"

export * from './project-manager-service';

export function provideProjectManager() {
    return {
        provide: ProjectManagerService,
        useClass: ProjectManagerServiceImpl
    }
}