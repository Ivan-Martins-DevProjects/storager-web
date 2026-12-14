import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { emitErrorToast } from '../components/error-toast/error-toast.events';
import { emitSessionExpired } from './session.events';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const cloned = req.clone({ withCredentials: true });

  return next(cloned).pipe(
    catchError((err) => {
      const isUnauthorized = err instanceof HttpErrorResponse && err.status === 401;
      const isLoginRequest = req.url.includes('/auth/login');

      if (isUnauthorized && !isLoginRequest) {
        emitSessionExpired();

        if (!req.url.includes('/auth/me')) {
          emitErrorToast(
            'Acesso expirado',
            'Sua sessão expirou. Faça login novamente para acessar este recurso.',
          );
        }
      }

      return throwError(() => err);
    }),
  );
};
