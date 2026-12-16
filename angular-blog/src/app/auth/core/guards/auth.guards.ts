import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Перевірка авторизації
// export const authGuard: CanActivateFn = () => {
//   const authService = inject(AuthService);
//   const router = inject(Router);

//   if (authService.isAuthenticated()) {
//     return true;
//   }
//   return router.createUrlTree(['/login']);
// };

export const authGuard: CanActivateFn = (_route, state) => {
 const authService = inject(AuthService);
 const router = inject(Router);

 if (authService.isAuthenticated()) {
   return true;
 }

 return router.createUrlTree(['/login'], {
   queryParams: { returnUrl: state.url },
 });
};


// Перевірка ролі (наприклад, тільки для адмінів)
export const roleGuard = (allowedRole: 'admin' | 'user'): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.currentUser()?.role === allowedRole) {
      return true;
    }
    return router.createUrlTree(['/forbidden']);
  };
};

// Щоб заборонити авторизованому користувачу переходити на сторінку входу або реєстрації, використовуйте функціональний гард guestGuard (CanActivateFn), який працює як дзеркальне відображення authGuard.

// Додавання guestGuard (auth.guards.ts)

// Додайте функцію guestGuard до вашого файлу з гардами:

// ... ваші існуючі authGuard та roleGuard ...

// Пускає на маршрут ТІЛЬКИ неавторизованих користувачів (гостей)
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Якщо користувач НЕ увійшов — дозволяємо відкрити сторінку (/login)
  if (!authService.isAuthenticated()) {
    return true;
  }

  // Якщо вже авторизований — перенаправляємо в кабінет або на головну
  return router.createUrlTree(['/profile']);
};


