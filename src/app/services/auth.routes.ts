export const AUTH_PLAIN_ROUTES = ['/login', '/recuperar-senha', '/verificar-email'];

export function isAuthPlainRoute(url: string): boolean {
  return AUTH_PLAIN_ROUTES.some((route) => url.startsWith(route));
}
