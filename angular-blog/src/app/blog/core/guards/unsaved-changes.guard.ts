// core/guards/unsaved-changes.guard.ts
import { CanDeactivateFn } from '@angular/router';

export interface HasUnsavedChanges {
  canDeactivate(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  if (component.canDeactivate()) {
    return true;
  }

  return window.confirm(
    'У вас є незбережені зміни. Ви дійсно хочете покинути сторінку?'
  );
};