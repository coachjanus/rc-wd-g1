import { Routes } from '@angular/router';
// import { PostList } from './features/blog/pages/post-list/post-list';
// import { PostDetail } from './features/blog/components/post-detail/post-detail';

import { PostsComponent } from './blog/components/posts/posts';
import { PostDetailsComponent } from './blog/components/post-details/post-details';
import { PostForm } from './blog/components/post-form/post-form';

export const routes: Routes = [
  { path: '', component: PostsComponent },
  { path: 'post/:id', component: PostDetailsComponent },
  { path: 'posts/new', component: PostForm },
  { path: 'posts/:id/edit', component: PostForm },
  { path: '**', redirectTo: '' }
];


