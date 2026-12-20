/**
 * Session tokens for the real API (bearer mode, as the API gateway expects).
 * - Access token (short-lived JWT): memory only, so it is gone when the tab closes.
 * - Refresh token: localStorage with "Remember me", otherwise sessionStorage (this tab only).
 * Never stores passwords.
 */
const REFRESH_KEY = 'rc_refresh';

let accessToken: string | null = null;

export interface SessionTokens { accessToken: string; refreshToken: string }

export const session = {
  accessToken: () => accessToken,
  refreshToken: (): string | null => localStorage.getItem(REFRESH_KEY) ?? sessionStorage.getItem(REFRESH_KEY),
  /** `remember` undefined keeps the refresh token where it already lives (used on refresh). */
  set(tokens: SessionTokens, remember?: boolean) {
    const persist = remember ?? localStorage.getItem(REFRESH_KEY) !== null;
    session.clear();
    accessToken = tokens.accessToken;
    (persist ? localStorage : sessionStorage).setItem(REFRESH_KEY, tokens.refreshToken);
  },
  clear() {
    accessToken = null;
    localStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  },
};
