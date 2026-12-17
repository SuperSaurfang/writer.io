import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { provideEnvironment } from '../environments';
import { routes } from './app.routes';
import {
  provideAiAssistantWorkspaceService,
  provideAiService,
  provideAuthService,
  provideBookExportsService,
  provideBooksService,
  provideCharactersService,
  provideChaptersService,
  provideProjectsService,
  provideProjectSessionService,
  provideProjectSearchService,
  provideSideBarToggleService,
  provideTimelineService,
  provideTimelineWorkspaceService,
} from './core/services';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes),
    provideEnvironment(),
    provideAiAssistantWorkspaceService(),
    provideAiService(),
    provideAuthService(),
    provideBookExportsService(),
    provideBooksService(),
    provideCharactersService(),
    provideChaptersService(),
    provideProjectsService(),
    provideProjectSessionService(),
    provideProjectSearchService(),
    provideSideBarToggleService(),
    provideTimelineService(),
    provideTimelineWorkspaceService(),
  ],
};
