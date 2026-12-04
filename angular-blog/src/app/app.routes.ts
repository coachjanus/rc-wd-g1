import { Routes } from '@angular/router';
// import { PostList } from './features/blog/pages/post-list/post-list';
import { Posts } from './blog/components/posts/posts';
import { PostDetails } from './blog/components/post-details/post-details';
import { About } from './features/blog/pages/about/about';
import { Contacts } from './blog/components/contacts/contacts';

export const routes: Routes = [
    { path: '', component: Posts },
    { path: 'post/:id', component: PostDetails },
    { path: 'about', component: About },
    { path: 'contact', component: Contacts },
    { path: '**', redirectTo: '' }
];
