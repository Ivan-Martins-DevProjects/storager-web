import { HttpInterceptorFn } from '@angular/common/http';
import { API_CONTEXT, API_VERSION, SKIP_AUTH } from './base-service';

interface ServiceConfig {
  name: string;
  path: string;
}

const services: ServiceConfig[] = [
  {
    name: 'stock_service',
    path: '/stock',
  },
  {
    name: 'stock_product_service',
    path: '/stock-product',
  },
  {
    name: 'category_service',
    path: '/categories',
  },
  {
    name: 'counting_service',
    path: '/counting',
  },
  {
    name: 'user_service',
    path: '/users',
  },
  {
    name: 'role_group_service',
    path: '/role-groups',
  },
  {
    name: 'dashboard_service',
    path: '/dashboard',
  },
  {
    name: 'organization_service',
    path: '/organization',
  },
];

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const service = req.context.get(API_CONTEXT);
  const version = req.context.get(API_VERSION);
  const skipAuth = req.context.get(SKIP_AUTH);

  const serviceConfig = services.find((item) => item.name === service);

  if (!serviceConfig) {
    return next(req);
  }

  let request = req.clone({
    url: `/api/${version}${serviceConfig.path}${req.url}`,
  });

  if (!skipAuth) {
    const token = localStorage.getItem('access_token');

    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(request);
};
