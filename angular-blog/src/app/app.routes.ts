// app.routes.ts

import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { AuthService, UserRole } from './auth/core/services/auth.service';
import { authGuard, guestGuard } from './auth/core/guards/auth.guards';

export const roleGuard = (allowedRoles: UserRole | UserRole[]): CanActivateFn => {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const role = authService.currentUser()?.role;

    if (role && roles.includes(role)) {
      return true;
    }
    return router.createUrlTree(['/forbidden']);
  };
};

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
  // {
  //   path: 'posts/new',
  //   loadComponent: () =>
  //     import('./blog/components/post-form/post-form').then((m) => m.PostForm),
  //   canActivate: [authGuard, roleGuard('user', 'admin')],
  //   canDeactivate: [PostForm],
  //   title: 'Нова стаття',
  // },
  // {
  //   path: 'posts/:id/edit',
  //   loadComponent: () =>
  //     import('./blog/components/post-form/post-form').then((m) => m.PostForm),
  //   canActivate: [authGuard, roleGuard(['author', 'admin'])],
  //   canDeactivate: [PostForm],
  //   title: 'Редагування статті',
  // },

  {
    path: 'posts/new',
    canActivate: [authGuard, roleGuard(['author', 'admin'])],
    loadComponent: () => import('./blog/components/post-form/post-form').then((m) => m.PostForm),
    title: 'Нова стаття',
  },
  {
    path: 'posts/:id/edit',
    canActivate: [authGuard, roleGuard(['author', 'admin'])],
    loadComponent: () => import('./blog/components/post-form/post-form').then((m) => m.PostForm),
    title: 'Редагування статті',
  },

  // Сторінка перегляду поста (йде після posts/new!)
  {
    path: 'posts/:id',
    loadComponent: () => import('./blog/components/post-details/post-details'),
    title: 'Перегляд статті',
  },
  // компонент сторінки входу
  {
    path: 'login',
    canActivate: [guestGuard], // <-- Захист від повторного входу
    loadComponent: () => import('./auth/components/auth-form/auth-form').then((m) => m.default),
    title: 'Вхід',
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./auth/components/profile/profile'),
    title: 'Профіль',
  },

  // { 
  //   path: 'admin', 
  //   canActivate: [authGuard, roleGuard('admin')],
  //   loadComponent: () => import('./features/admin/admin.component') 
  // },
  //   {
  //   path: 'profile',
  //   canActivate: [authGuard, roleGuard(['author', 'admin'])],
  //   loadComponent: () => import('./auth/components/profile/profile').then((m) => m.Profile),
  //   title: 'Профіль',
  // },

  // { 
  //   path: 'admin', 
  //   canActivate: [authGuard, roleGuard('admin')],
  //   loadComponent: () => import('./features/admin/admin.component') 
  // },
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

