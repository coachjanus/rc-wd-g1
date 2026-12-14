import {
  Directive,
  TemplateRef,
  ViewContainerRef,
  inject,
  input,
  effect
} from '@angular/core';
import { AuthService, UserRole } from '../../auth/core/services/auth.service';

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private authService = inject(AuthService);

  appHasRole = input.required<UserRole | UserRole[]>();
  appHasRoleElse = input<TemplateRef<unknown> | null>(null);

  private currentView: 'then' | 'else' | null = null;

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      const allowed = this.appHasRole();
      const elseTpl = this.appHasRoleElse();

      const roles = Array.isArray(allowed) ? allowed : [allowed];
      const hasAccess = !!user && roles.includes(user.role);

      if (hasAccess) {
        if (this.currentView !== 'then') {
          this.viewContainer.clear();
          this.viewContainer.createEmbeddedView(this.templateRef);
          this.currentView = 'then';
        }
      } else if (elseTpl) {
        if (this.currentView !== 'else') {
          this.viewContainer.clear();
          this.viewContainer.createEmbeddedView(elseTpl);
          this.currentView = 'else';
        }
      } else if (this.currentView !== null) {
        this.viewContainer.clear();
        this.currentView = null;
      }
    });
  }
}


// @Directive({
//   selector: '[appHasRole]',
//   standalone: true,
// })
// export class HasRoleDirective {
//   private readonly templateRef = inject(TemplateRef<unknown>);
//   private readonly viewContainer = inject(ViewContainerRef);
//   private readonly authService = inject(AuthService);

//   // Основний вхідний сигнал: роль або масив ролей
//   appHasRole = input.required<UserRole | UserRole[]>();

//   // Додатковий сигнал для мікродсинтаксису "; else templateRef"
//   appHasRoleElse = input<TemplateRef<unknown>>();

//   // Відстежуємо, який саме шаблон зараз відрендерено в DOM
//   private activeView: 'main' | 'else' | null = null;

//   constructor() {
//     effect(() => {
//       const allowed = this.appHasRole();
//       const elseTemplate = this.appHasRoleElse();
//       const allowedRoles = Array.isArray(allowed) ? allowed : [allowed];
//       const currentRole = this.authService.currentUser()?.role;

//       const hasAccess = !!currentRole && allowedRoles.includes(currentRole);

//       if (hasAccess) {
//         if (this.activeView !== 'main') {
//           this.viewContainer.clear();
//           this.viewContainer.createEmbeddedView(this.templateRef);
//           this.activeView = 'main';
//         }
//       } else if (elseTemplate) {
//         if (this.activeView !== 'else') {
//           this.viewContainer.clear();
//           this.viewContainer.createEmbeddedView(elseTemplate);
//           this.activeView = 'else';
//         }
//       } else {
//         if (this.activeView !== null) {
//           this.viewContainer.clear();
//           this.activeView = null;
//         }
//       }
//     });
//   }
// }