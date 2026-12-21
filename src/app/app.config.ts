import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideAppInitializer, inject } from '@angular/core';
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
  provideProjectManager,
  provideProjectContextService,
} from './core/services';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

const AUTH_ICONS = ['google-logo'];

const appInitializer = () => {
  const iconRegistry = inject(MatIconRegistry);
      const sanitizer = inject(DomSanitizer);

      AUTH_ICONS.forEach((icon) => {
        iconRegistry.addSvgIcon(
          icon,
          sanitizer.bypassSecurityTrustResourceUrl(`icons/${icon}.svg`)
        );
      });
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideAppInitializer(appInitializer),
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
    provideProjectManager(),
    provideProjectContextService(),
    provideProjectSessionService(),
    provideProjectSearchService(),
    provideSideBarToggleService(),
    provideTimelineService(),
    provideTimelineWorkspaceService(),
  ],
};
