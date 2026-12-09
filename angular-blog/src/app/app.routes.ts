// app.routes.ts
import { Routes } from '@angular/router';
import { PostForm } from './blog/components/post-form/post-form';
import { roleGuard } from './core/guards/role.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'posts', pathMatch: 'full' },

  // Публічні сторінки блогу
  {
    path: 'posts',
    loadComponent: () =>
      import('./blog/components/posts/posts').then((m) => m.PostsComponent),
    title: 'Усі статті блогу',
  },
  // Захищені сторінки створення та редагування
  {
    path: 'posts/new',
    loadComponent: () =>
      import('./blog/components/post-form/post-form').then((m) => m.PostForm),
    canActivate: [authGuard, roleGuard(['author', 'admin'])],
    canDeactivate: [PostForm],
    title: 'Нова стаття',
  },
  {
    path: 'posts/:id/edit',
    loadComponent: () =>
      import('./blog/components/post-form/post-form').then((m) => m.PostForm),
    canActivate: [authGuard, roleGuard(['author', 'admin'])],
    canDeactivate: [PostForm],
    title: 'Редагування статті',
  },

  // Сторінка перегляду поста (йде після posts/new!)
  
  // { path: '', component: PostsComponent },
  // { path: 'post/:id', component: PostDetailsComponent },
  // {
  //   path: 'posts/:id',
  //   loadComponent: () =>
  //     import('./blog/components/post-details/post-details').then(
  //       (m) => m.PostDetailsComponent
  //     ),
  // },
  {
    path: 'posts/:id',
    loadComponent: () => import('./blog/components/post-details/post-details'),
  },

    // компонент сторінки входу
    {
      path: 'login',
      loadComponent: () =>
        import('./auth/pages/login/login.component/login.component').then((m) => m.LoginComponent),
      title: 'Вхід',
    },

    // Сторінка 404
    {
      path: '**',
      loadComponent: () =>
        import('./shared/pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
      title: 'Сторінку не знайдено',
    },

];




