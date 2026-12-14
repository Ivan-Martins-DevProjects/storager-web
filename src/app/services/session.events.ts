export const SESSION_EXPIRED_EVENT = 'app:session-expired';

export function emitSessionExpired(): void {
  document.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
}
