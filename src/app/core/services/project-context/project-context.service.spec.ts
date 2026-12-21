/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { ProjectContextServiceImpl } from './project-context.service';

describe('Service: ProjectContext', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectContextServiceImpl]
    });
  });

  it('should ...', inject([ProjectContextServiceImpl], (service: ProjectContextServiceImpl) => {
    expect(service).toBeTruthy();
  }));
});
