import { TestBed } from '@angular/core/testing';
import { LouagisteService } from './louagiste-service';

describe('LouagisteService', () => {
  let service: LouagisteService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LouagisteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
