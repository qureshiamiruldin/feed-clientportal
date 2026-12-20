import { request } from '@/core/api/httpClient';
import { session } from '@/core/api/session';
import type { LoginInput, SignupInput } from '../../domain/entities/User';
import { SessionResponseModel } from '../models/SessionModel';

/** Real auth through the API gateway. Keeps the tokens in core/api/session; returns the user JSON. */
export const authRemote = {
  async login(input: LoginInput) {
    const res = SessionResponseModel.parse(await request('/auth/login', { method: 'POST', body: input }));
    session.set(res.session, input.remember);
    return res.user;
  },
  async signup(input: SignupInput) {
    const res = SessionResponseModel.parse(await request('/auth/signup', { method: 'POST', body: input }));
    session.set(res.session, false);
    return res.user;
  },
  async logout() {
    const refreshToken = session.refreshToken();
    try {
      if (refreshToken) await request('/auth/logout', { method: 'POST', body: { refreshToken } });
    } finally {
      session.clear();
    }
    return null;
  },
  async me(): Promise<unknown> {
    // Nothing stored: logged out, no need to ask the server.
    if (!session.accessToken() && !session.refreshToken()) return { user: null };
    return request('/auth/me');
  },
};
export type AuthDataSource = typeof authRemote;
