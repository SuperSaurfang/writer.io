import { InjectionToken } from '@angular/core';
import { AppEnvironment } from './environment.model';
import { environment } from './environment';

export type { AppEnvironment } from './environment.model';

export const APP_ENVIRONMENT = new InjectionToken<AppEnvironment>('APP_ENVIRONMENT');

export function provideEnvironment() {
  return {
    provide: APP_ENVIRONMENT,
    useValue: environment,
  };
}
