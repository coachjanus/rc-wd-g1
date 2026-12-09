import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Редирект на сторінку входу зі збереженням маршруту, куди намагався потрапити користувач
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};