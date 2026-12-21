import { ProjectContextService } from "./project-context-service";
import { ProjectContextServiceImpl } from "./project-context.service";

export * from './project-context-service';

export function provideProjectContextService() {
    return {
        provide: ProjectContextService,
        useClass: ProjectContextServiceImpl
    }
}