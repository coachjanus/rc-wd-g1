import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export type UserRole = 'reader' | 'author' | 'admin';

export const roleGuard = (allowedRoles: UserRole[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const userRole = authService.currentUser()?.role;

    if (userRole && allowedRoles.some((role) => role === userRole)) {
      return true;
    }

    // Якщо прав недостатньо — перенаправляємо на сторінку 403 із переліком потрібних ролей
    return router.createUrlTree(['/forbidden'], {
      queryParams: { required: allowedRoles.join(',') },
    });
  };
};