import { HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { firstValueFrom, throwError } from 'rxjs';

import { authInterceptor } from './auth.interceptor';
import {
  ERROR_TOAST_EVENT,
  type ErrorToastDetail,
} from '../components/error-toast/error-toast.events';
import { SESSION_EXPIRED_EVENT } from './session.events';

describe('authInterceptor', () => {
  const request = (url: string) => new HttpRequest('GET', url);

  const failingWith =
    (error: HttpErrorResponse): HttpHandlerFn =>
    () =>
      throwError(() => error);

  const captureToasts = () => {
    const toasts: ErrorToastDetail[] = [];
    const listener = (event: Event) => toasts.push((event as CustomEvent<ErrorToastDetail>).detail);
    document.addEventListener(ERROR_TOAST_EVENT, listener);
    return {
      toasts,
      stop: () => document.removeEventListener(ERROR_TOAST_EVENT, listener),
    };
  };

  const captureSessionExpired = () => {
    let count = 0;
    const listener = () => (count += 1);
    document.addEventListener(SESSION_EXPIRED_EVENT, listener);
    return {
      count: () => count,
      stop: () => document.removeEventListener(SESSION_EXPIRED_EVENT, listener),
    };
  };

  it('deve exibir toast e sinalizar sessão expirada ao receber 401 em um módulo', async () => {
    const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
    const toasts = captureToasts();
    const sessionExpired = captureSessionExpired();

    try {
      await expect(
        firstValueFrom(authInterceptor(request('/list-all-items'), failingWith(error))),
      ).rejects.toBe(error);
    } finally {
      toasts.stop();
      sessionExpired.stop();
    }

    expect(toasts.toasts).toHaveLength(1);
    expect(toasts.toasts[0].title).toBe('Acesso expirado');
    expect(toasts.toasts[0].description).toContain('sessão expirou');
    expect(sessionExpired.count()).toBe(1);
  });

  it('deve sinalizar sessão expirada no 401 do /auth/me sem exibir toast', async () => {
    const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
    const toasts = captureToasts();
    const sessionExpired = captureSessionExpired();

    try {
      await expect(
        firstValueFrom(authInterceptor(request('/auth/me'), failingWith(error))),
      ).rejects.toBe(error);
    } finally {
      toasts.stop();
      sessionExpired.stop();
    }

    expect(toasts.toasts).toHaveLength(0);
    expect(sessionExpired.count()).toBe(1);
  });

  it('não deve sinalizar sessão expirada nem exibir toast para o 401 do login', async () => {
    const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
    const toasts = captureToasts();
    const sessionExpired = captureSessionExpired();

    try {
      await expect(
        firstValueFrom(authInterceptor(request('/auth/login'), failingWith(error))),
      ).rejects.toBe(error);
    } finally {
      toasts.stop();
      sessionExpired.stop();
    }

    expect(toasts.toasts).toHaveLength(0);
    expect(sessionExpired.count()).toBe(0);
  });

  it('não deve sinalizar sessão expirada nem exibir toast para outros erros', async () => {
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });
    const toasts = captureToasts();
    const sessionExpired = captureSessionExpired();

    try {
      await expect(
        firstValueFrom(authInterceptor(request('/list-all-items'), failingWith(error))),
      ).rejects.toBe(error);
    } finally {
      toasts.stop();
      sessionExpired.stop();
    }

    expect(toasts.toasts).toHaveLength(0);
    expect(sessionExpired.count()).toBe(0);
  });
});
