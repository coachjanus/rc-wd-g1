import {
  Directive,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { UserRole } from '../../core/guards/role.guard';
import { AuthService } from '../../core/services/auth.service';

@Directive({
  selector: '[appHasRole]',
  standalone: true,
})
export class HasRoleDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly authService = inject(AuthService);

  // Основний вхідний сигнал: роль або масив ролей
  appHasRole = input.required<UserRole | UserRole[]>();

  // Додатковий сигнал для мікродсинтаксису "; else templateRef"
  appHasRoleElse = input<TemplateRef<unknown>>();

  // Відстежуємо, який саме шаблон зараз відрендерено в DOM
  private activeView: 'main' | 'else' | null = null;

  constructor() {
    effect(() => {
      const allowed = this.appHasRole();
      const elseTemplate = this.appHasRoleElse();
      const allowedRoles = Array.isArray(allowed) ? allowed : [allowed];
      const currentRole = this.authService.currentUser()?.role;

      const hasAccess = !!currentRole && allowedRoles.includes(currentRole);

      if (hasAccess) {
        if (this.activeView !== 'main') {
          this.viewContainer.clear();
          this.viewContainer.createEmbeddedView(this.templateRef);
          this.activeView = 'main';
        }
      } else if (elseTemplate) {
        if (this.activeView !== 'else') {
          this.viewContainer.clear();
          this.viewContainer.createEmbeddedView(elseTemplate);
          this.activeView = 'else';
        }
      } else {
        if (this.activeView !== null) {
          this.viewContainer.clear();
          this.activeView = null;
        }
      }
    });
  }
}