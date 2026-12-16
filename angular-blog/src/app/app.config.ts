import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { LOCALE_ID } from '@angular/core';
// Імпортуємо функції для реєстрації локалі
import { registerLocaleData } from '@angular/common';
import localeUk from '@angular/common/locales/uk';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth/core/interceptors/auth.interceptor';

// Реєструємо українську локаль в Angular
registerLocaleData(localeUk, 'uk-UA');
registerLocaleData(localeUk); // Реєструємо дані української локалі

// У PostForm параметр маршруту приймається як сигнал id = input<string>(). Щоб Angular автоматично передавав :id із URL у цей input(), переконайтеся, що у вашому app.config.ts увімкнено withComponentInputBinding():
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding() // Обов'язково для роботи id = input.required<string>()
    ),
    // 3. Встановлюємо uk-UA локаллю за замовчуванням для всього застосунку
    { provide: LOCALE_ID, useValue: 'uk-UA' }, 
    // provideHttpClient(withFetch(), withInterceptors[...])),
    provideHttpClient(withInterceptors([authInterceptor]))
    // ... решта провайдерів
  ]
};
