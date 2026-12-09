import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopProgressBar } from './top-progress-bar';

describe('TopProgressBar', () => {
  let component: TopProgressBar;
  let fixture: ComponentFixture<TopProgressBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopProgressBar],
    }).compileComponents();

    fixture = TestBed.createComponent(TopProgressBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
