import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from './httpClient';
import { session } from './session';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('httpClient token handling', () => {
  afterEach(() => { vi.unstubAllGlobals(); session.clear(); });

  it('sends the bearer token, refreshes once on 401, and retries', async () => {
    session.set({ accessToken: 'old-access', refreshToken: 'refresh-1' }, true);
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(json(401, { message: 'expired' }))
      .mockResolvedValueOnce(json(200, { session: { accessToken: 'new-access', refreshToken: 'refresh-2' } }))
      .mockResolvedValueOnce(json(200, { ok: true }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(request('/feeds/f/audit')).resolves.toEqual({ ok: true });
    expect(fetchMock.mock.calls[0]![1].headers.Authorization).toBe('Bearer old-access');
    expect(JSON.parse(fetchMock.mock.calls[1]![1].body)).toEqual({ refreshToken: 'refresh-1' });
    expect(fetchMock.mock.calls[2]![1].headers.Authorization).toBe('Bearer new-access');
    expect(localStorage.getItem('rc_refresh')).toBe('refresh-2');
  });

  it('clears the session when the refresh token is rejected', async () => {
    session.set({ accessToken: 'a', refreshToken: 'r' }, false);
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(json(401, { message: 'expired' }))
      .mockResolvedValueOnce(json(401, { message: 'Your session has expired.' })));
    await expect(request('/auth/me')).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(session.refreshToken()).toBeNull();
    expect(session.accessToken()).toBeNull();
  });
});
