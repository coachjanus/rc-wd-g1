import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostsHeader } from './posts-header';

describe('PostsHeader', () => {
  let component: PostsHeader;
  let fixture: ComponentFixture<PostsHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostsHeader],
    }).compileComponents();

    fixture = TestBed.createComponent(PostsHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
