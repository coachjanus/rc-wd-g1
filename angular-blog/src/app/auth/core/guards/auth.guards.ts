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




