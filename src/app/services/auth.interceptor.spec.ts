import { HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { firstValueFrom, throwError } from 'rxjs';

import { authInterceptor } from './auth.interceptor';
import { ERROR_TOAST_EVENT, type ErrorToastDetail } from '../components/error-toast/error-toast.events';

describe('authInterceptor', () => {
  const request = (url: string) => new HttpRequest('GET', url);

  const failingWith = (error: HttpErrorResponse): HttpHandlerFn =>
    () => throwError(() => error);

  const captureToasts = () => {
    const toasts: ErrorToastDetail[] = [];
    const listener = (event: Event) => toasts.push((event as CustomEvent<ErrorToastDetail>).detail);
    document.addEventListener(ERROR_TOAST_EVENT, listener);
    return {
      toasts,
      stop: () => document.removeEventListener(ERROR_TOAST_EVENT, listener),
    };
  };

  it('deve exibir toast amigável ao receber 401 em um módulo', async () => {
    const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
    const { toasts, stop } = captureToasts();

    try {
      await expect(
        firstValueFrom(authInterceptor(request('/list-all-items'), failingWith(error)))
      ).rejects.toBe(error);
    } finally {
      stop();
    }

    expect(toasts).toHaveLength(1);
    expect(toasts[0].title).toBe('Acesso expirado');
    expect(toasts[0].description).toContain('sessão expirou');
  });

  it('não deve exibir toast para o 401 do login', async () => {
    const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
    const { toasts, stop } = captureToasts();

    try {
      await expect(
        firstValueFrom(authInterceptor(request('/auth/login'), failingWith(error)))
      ).rejects.toBe(error);
    } finally {
      stop();
    }

    expect(toasts).toHaveLength(0);
  });

  it('não deve exibir toast para outros erros', async () => {
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });
    const { toasts, stop } = captureToasts();

    try {
      await expect(
        firstValueFrom(authInterceptor(request('/list-all-items'), failingWith(error)))
      ).rejects.toBe(error);
    } finally {
      stop();
    }

    expect(toasts).toHaveLength(0);
  });
});
