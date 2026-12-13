import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { emitErrorToast } from '../components/error-toast/error-toast.events';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const cloned = req.clone({ withCredentials: true });

  return next(cloned).pipe(
    catchError(err => {
      if (err instanceof HttpErrorResponse && err.status === 401 && !req.url.includes('/auth/login') && !req.url.includes('/auth/me')) {
        emitErrorToast(
          'Acesso expirado',
          'Sua sessão expirou. Faça login novamente para acessar este recurso.'
        );
      }
      return throwError(() => err);
    })
  );
};
