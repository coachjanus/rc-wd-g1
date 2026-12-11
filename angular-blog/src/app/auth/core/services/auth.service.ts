// сервіс (AuthService) є центральним сховищем стану автентифікації (Single Source of Truth) 
// на базі Angular Signals, яке синхронізує сесію користувача між пам'яттю додатку та localStorage.
// Він відповідає за взаємодію з бекендом (логін, реєстрація, оновлення токенів), 
// збереження даних про поточного користувача та надання реактивних сигналів для компонентів і ґардів.

import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

// Моделі даних (User, AuthResponse) — чітко описують структуру відповіді від сервера: 
// пару токенів (accessToken, refreshToken) та об'єкт профілю з роллю ('user' | 'admin').
export interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
// @Injectable({ providedIn: 'root' }) — реєструє сервіс як глобальний синглтон (один екземпляр на весь додаток).
@Injectable({ providedIn: 'root' })
export class AuthService {
  // inject(HttpClient) та inject(Router) — сучасний функціональний підхід до впровадження залежностей без конструктора.
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly API_URL = '/api/auth';

  // Приватні сигнали стану
  // private _currentUser = signal<User | null>(this.getUserFromStorage()) — сигнал, що зберігає поточного користувача або null, ініціалізується з localStorage.
  // Приватний сигнал, який може змінювати лише сам сервіс. 
  // При старті додатку він одразу викликає getUserFromStorage(), тому після перезавантаження сторінки користувач залишається залогіненим.
  private _currentUser = signal<User | null>(this.getUserFromStorage());
  
  // Публічні сигнали для компонентів

  // Публічна версія сигналу «тільки для читання». Компоненти можуть читати дані користувача (authService.currentUser()?.email), але не можуть випадково перезаписати їх ззовні.
  currentUser = this._currentUser.asReadonly();
  // computed() — створює похідні сигнали, які автоматично оновлюються при зміні _currentUser.
  // isAuthenticated — сигнал, що повертає true, якщо користувач авторизований (тобто _currentUser не null).
  // Обчислюваний сигнал, який автоматично повертає true, якщо об'єкт користувача існує, і false, якщо там null.
  isAuthenticated = computed(() => !!this._currentUser());
  // isAdmin — сигнал, що повертає true, якщо роль користувача 'admin'.
  // Зручний прапорець для швидкої перевірки прав адміністратора в шаблонах або логіці.

  isAdmin = computed(() => this._currentUser()?.role === 'admin');


// Методи сервісу
//  Методи роботи з API (login, register, refreshToken)

// Усі три методи повертають холодний Observable (запит не відправиться, доки компонент або інтерсептор не викличе .subscribe()).

// login() та register() відправляють POST-запит із даними користувача на /api/auth/login або /api/auth/register.

  // login(credentials: { email: string; password: string }) {
  // Виконує POST-запит на бекенд для логіну користувача. 
  // Після успішної відповіді викликає handleAuthSuccess(), яка зберігає токени та дані користувача в localStorage і оновлює сигнал _currentUser.
  // Метод повертає Observable<AuthResponse>, який можна підписати в компоненті для обробки результату.
  // 
  login(credentials: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap((res) => this.handleAuthSuccess(res))
    );
  }


  // 
register(data: { name: string; email: string; password: string }) {
  return this.http.post<AuthResponse>(`${this.API_URL}/register`, data).pipe(
    tap((res) => this.handleAuthSuccess(res))
  );
}

  // refreshToken() дістає збережений refreshToken із localStorage і відправляє його на /api/auth/refresh, 
  // щоб отримати нову пару токенів без повторного введення пароля (зазвичай викликається з HTTP-інтерсептора при помилці 401 Unauthorized).
  refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<AuthResponse>(`${this.API_URL}/refresh`, { refreshToken }).pipe(
      tap((res) => this.handleAuthSuccess(res))
    );
  }
  // Оператор RxJS .pipe(tap((res) => this.handleAuthSuccess(res)))
  // tap дозволяє виконати побічну дію (зберегти токени та оновити сигнал) у момент успішної відповіді сервера, не змінюючи самі дані, які далі отримає компонент у своєму .subscribe().
 

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('accessToken');
  }
// Збереження та очищення сесії

// • handleAuthSuccess(res: AuthResponse) — єдине місце, де фіксується успішний вхід:
// 	1. Записує accessToken і refreshToken у localStorage.
// 	2. Серіалізує об'єкт user у рядок (JSON.stringify) і зберігає в localStorage.
// 	3. Оновлює сигнал this._currentUser.set(res.user) — у цю мить усі компоненти, меню та ґарди, які читають currentUser, isAuthenticated або isAdmin, миттєво оновлюються.
// • logout() — виконує зворотну дію: видаляє всі три ключі з localStorage, обнуляє сигнал _currentUser.set(null) і перенаправляє користувача на сторінку входу (/login).
// • getToken() — простий геттер для HTTP-інтерсептора, щоб додавати заголовок Authorization: Bearer <token> до кожного вихідного запиту.
  private handleAuthSuccess(res: AuthResponse) {
    localStorage.setItem('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.user));
    this._currentUser.set(res.user);
  }

  private getUserFromStorage(): User | null {
    const userJson = localStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  }
}

// На що варто звернути увагу (потенційні покращення)

// 1. Захист від битого JSON у getUserFromStorage(): Якщо хтось вручну змінить значення 'user' у DevTools браузера на невалідний рядок, JSON.parse() викине помилку та зламає запуск додатку. Краще обгорнути його в блок try { ... } catch { return null; }.
// 2. Очищення стану без редіректу: Іноді буває корисно розділити clearAuthData() (просте очищення localStorage і сигналу) та logout() (очищення + перехід на /login), щоб інтерсептор міг тихо скинути прострочену сесію на публічних сторінках без примусового редіректу.