import { TestBed } from '@angular/core/testing';

import { NavigationLoader } from './navigation-loader';

describe('NavigationLoader', () => {
  let service: NavigationLoader;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NavigationLoader);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
