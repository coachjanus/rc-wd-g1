// app.routes.ts
import { Routes } from '@angular/router';
import { PostForm } from './blog/components/post-form/post-form';
import { roleGuard } from './auth/core/guards/role.guards';
// import { authGuard } from './core/guards/auth.guard';
import { authGuard } from './auth/core/guards/auth.guards';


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
    canActivate: [authGuard, roleGuard('user', 'admin')],
    canDeactivate: [PostForm],
    title: 'Нова стаття',
  },
  // {
  //   path: 'posts/:id/edit',
  //   loadComponent: () =>
  //     import('./blog/components/post-form/post-form').then((m) => m.PostForm),
  //   canActivate: [authGuard, roleGuard(['author', 'admin'])],
  //   canDeactivate: [PostForm],
  //   title: 'Редагування статті',
  // },

  // Сторінка перегляду поста (йде після posts/new!)
  
  {
    path: 'posts/:id',
    loadComponent: () => import('./blog/components/post-details/post-details'),
    title: 'Перегляд статті',
  },

    // компонент сторінки входу
    // {
    //   path: 'login',
    //   loadComponent: () =>
    //     import('./auth/pages/login/login.component/login.component').then((m) => m.LoginComponent),
    //   title: 'Вхід',
    // },

    { 
        path: 'login', 
        loadComponent: () => import('./auth/components/auth-form/auth-form').then((m) => m.default),
        title: 'Вхід',
    },
    { 
        path: 'profile', 
        canActivate: [authGuard],
        loadComponent: () => import('./auth/components/profile/profile').then((m) => m.Profile),
        title: 'Профіль',
    },
    // { 
    //   path: 'admin', 
    //   canActivate: [authGuard, roleGuard('admin')],
    //   loadComponent: () => import('./features/admin/admin.component') 
    // },

    // Сторінка 404
    {
      path: '**',
      loadComponent: () =>
        import('./shared/pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
      title: 'Сторінку не знайдено',
    },

];

