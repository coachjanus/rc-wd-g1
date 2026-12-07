import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishForm } from './publish-form';

describe('PublishForm', () => {
  let component: PublishForm;
  let fixture: ComponentFixture<PublishForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublishForm],
    }).compileComponents();

    fixture = TestBed.createComponent(PublishForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
