import { ProjectMangerService } from "./project-manager-service"
import { ProjectMangerServiceImpl } from "./project-manager.service"

export * from './project-manager-service';

export function provideProjectManager() {
    return {
        provide: ProjectMangerService,
        useClass: ProjectMangerServiceImpl
    }
}