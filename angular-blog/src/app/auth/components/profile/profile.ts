import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  standalone: true,
})
export default class Profile {
  private http = inject(HttpClient);
  authService = inject(AuthService);

  isLoading = signal(false);
  logs = signal<string[]>([]);
  currentToken = signal<string | null>(this.authService.getToken());

  // 1. Одиночний захищений запит
  fetchSingleData() {
    this.isLoading.set(true);
    this.addLog('Відправка одиночного запиту до /api/profile/data...');

    this.http
      .get<{ secretData: string }>('/api/profile/data')
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          this.addLog(`✅ Успіх: ${res.secretData}`);
          this.updateDisplayedToken();
        },
        error: (err) => this.addLog(`❌ Помилка: ${err.status} ${err.error?.message || ''}`)
      });
  }

  // 2. Три паралельні запити одночасно (тест черги та Race Condition)
  fetchParallelData() {
    this.isLoading.set(true);
    this.addLog('🚀 Запуск 3 паралельних запитів через forkJoin...');

    forkJoin({
      req1: this.http.get<{ secretData: string }>('/api/profile/data'),
      req2: this.http.get<{ secretData: string }>('/api/profile/data'),
      req3: this.http.get<{ secretData: string }>('/api/profile/data')
    })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => {
          this.addLog('✅ Усі 3 паралельні запити успішно виконані!');
          this.updateDisplayedToken();
        },
        error: (err) => this.addLog(`❌ Один із запитів впав: ${err.status}`)
      });
  }

  // 3. Імітація простроченого токена в localStorage
  corruptAccessToken() {
    localStorage.setItem('accessToken', 'expired-invalid-token');
    this.updateDisplayedToken();
    this.addLog('⚠️ accessToken у localStorage замінено на невалідний.');
  }

  // 4. Імітація простроченого refresh-токена (має викинути на /login)
  corruptBothTokens() {
    localStorage.setItem('accessToken', 'expired-access-token');
    localStorage.setItem('refreshToken', 'expired-refresh-token');
    this.updateDisplayedToken();
    this.addLog('🚨 Обидва токени зіпсовано. Наступний запит має розлогінити користувача.');
  }

  clearLogs() {
    this.logs.set([]);
  }

  private updateDisplayedToken() {
    this.currentToken.set(this.authService.getToken());
  }

  private addLog(message: string) {
    const time = new Date().toLocaleTimeString('uk-UA');
    this.logs.update((prev) => [`[${time}] ${message}`, ...prev]);
  }
}
