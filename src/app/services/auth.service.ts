import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, of, switchMap, tap } from 'rxjs';
import { isAuthPlainRoute } from './auth.routes';
import { SESSION_EXPIRED_EVENT } from './session.events';

export interface TutorialStatus {
  id: string;
  description: string;
  status: 'pending' | 'completed';
}

export interface User {
  id: string;
  name: string;
  email: string;
  organization_id: string;
  organization_name: string;
  tutorial_completed: boolean;
  tutorials: TutorialStatus[];
  roles: string[];
}

export interface RegisterResponse {
  email: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly user = signal<User | null>(null);

  constructor() {
    document.addEventListener(SESSION_EXPIRED_EVENT, this.onSessionExpired);
    this.me().subscribe({ error: () => this.user.set(null) });
  }

  private readonly onSessionExpired = (): void => {
    localStorage.removeItem('access_token');
    this.user.set(null);

    if (!isAuthPlainRoute(this.router.url)) {
      void this.router.navigate(['/login'], { replaceUrl: true });
    }
  };

  me(): Observable<User> {
    return this.http.get<User>('/api/v1/auth/me').pipe(tap((u) => this.user.set(u)));
  }

  login(email: string, password: string) {
    return this.http
      .post('/api/v1/auth/login', { email, password })
      .pipe(switchMap(() => this.me()));
  }

  register(organizationName: string, ownerName: string, email: string, password: string) {
    return this.http.post<RegisterResponse>('/api/v1/auth/register', {
      organization_name: organizationName,
      owner_name: ownerName,
      email,
      password,
    });
  }

  forgotPassword(email: string) {
    return this.http.post<void>('/api/v1/auth/forgot-password', { email });
  }

  resetPassword(token: string, password: string) {
    return this.http.post<void>('/api/v1/auth/reset-password', { token, password });
  }

  verifyEmail(token: string) {
    return this.http.post<void>('/api/v1/auth/verify-email', { token });
  }

  resendVerification(email: string) {
    return this.http.post<void>('/api/v1/auth/resend-verification', { email });
  }

  completeTutorial(id: string) {
    return this.http
      .patch<void>(`/api/v1/auth/tutorials/${encodeURIComponent(id)}/complete`, {})
      .pipe(
        tap(() =>
          this.user.update((current) => {
            if (!current) {
              return current;
            }

            const tutorials = (current.tutorials ?? []).map((tutorial) =>
              tutorial.id === id ? { ...tutorial, status: 'completed' as const } : tutorial,
            );

            return {
              ...current,
              tutorials,
              tutorial_completed: tutorials.every((tutorial) => tutorial.status === 'completed'),
            };
          }),
        ),
      );
  }

  hasRole(...roles: string[]): boolean {
    const user = this.user();

    return Boolean(user?.roles?.some((role) => roles.includes(role)));
  }

  defaultRoute(): string {
    if (this.hasRole('admin', 'dashboard-read')) {
      return '/dashboard';
    }

    if (this.hasRole('admin', 'stock-reader')) {
      return '/estoque';
    }

    if (this.hasRole('admin', 'counting-read')) {
      return '/contagem';
    }

    if (this.hasRole('admin', 'category-read')) {
      return '/configuracoes/categorias';
    }

    if (this.hasRole('admin', 'user-read')) {
      return '/configuracoes/usuarios';
    }

    if (this.hasRole('admin')) {
      return '/configuracoes/empresa';
    }

    return '/login';
  }

  isTutorialPending(id: string): boolean {
    const user = this.user();

    if (!user) {
      return false;
    }

    const tutorial = user.tutorials?.find((item) => item.id === id);

    return tutorial?.status !== 'completed';
  }

  logout() {
    return this.http.post('/api/v1/auth/logout', {}).pipe(
      catchError(() => of(null)),
      finalize(() => {
        localStorage.removeItem('access_token');
        this.user.set(null);
        this.router.navigate(['/login']);
      }),
    );
  }
}
