import { z } from 'zod';
import { env } from '@/core/config/env';
import { AppError, type AppErrorKind } from '@/core/errors/AppError';
import { session } from './session';

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

let onUnauthorized: (() => void) | null = null;
/** Registered by the auth feature: logs out and redirects to /login on any 401. */
export const setUnauthorizedHandler = (fn: (() => void) | null) => { onUnauthorized = fn; };

const kindFor = (status: number): AppErrorKind =>
  status === 401 ? 'unauthorized' : status === 404 ? 'notFound' : status === 409 ? 'conflict'
  : status === 400 || status === 422 ? 'validation' : status >= 500 ? 'server' : 'unknown';

export const toAppError = (e: ApiError) => new AppError(kindFor(e.status), e.message, e.status);

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON body. */
  body?: unknown;
  /** Raw body (e.g. an uploaded file) sent with `contentType`. */
  raw?: Blob;
  contentType?: string;
  /** 'blob' for downloads. Default 'json'. */
  responseType?: 'json' | 'blob';
  signal?: AbortSignal;
}

/** Auth endpoints that must never trigger a token refresh. */
const NO_REFRESH = new Set(['/auth/login', '/auth/signup', '/auth/refresh', '/auth/logout']);

async function send(path: string, { method = 'GET', body, raw, contentType, responseType = 'json', signal }: RequestOptions) {
  const headers: Record<string, string> = { Accept: responseType === 'blob' ? '*/*' : 'application/json' };
  if (raw) headers['Content-Type'] = contentType ?? 'application/octet-stream';
  else if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = session.accessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers,
      body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal,
    });
  } catch {
    throw new AppError('network', 'Could not reach the server. Check your connection.');
  }
  if (res.ok && responseType === 'blob') return { res, data: await res.blob() as unknown };
  const text = await res.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { res, data };
}

const RefreshResponse = z.object({ session: z.object({ accessToken: z.string(), refreshToken: z.string() }) });

let refreshing: Promise<boolean> | null = null;

/** Swaps the refresh token for a new pair. Single-flight: parallel 401s share one refresh. */
export function refreshSession(): Promise<boolean> {
  refreshing ??= (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const refreshToken = session.refreshToken();
      if (!refreshToken) return false;
      const { res, data } = await send('/auth/refresh', { method: 'POST', body: { refreshToken } });
      const parsed = RefreshResponse.safeParse(data);
      if (res.ok && parsed.success) {
        session.set(parsed.data.session);
        return true;
      }
      // Another tab may have rotated the token meanwhile: try once more with the new one.
      if (session.refreshToken() === refreshToken) break;
    }
    session.clear();
    return false;
  })().finally(() => { refreshing = null; });
  return refreshing;
}

/** The single fetch wrapper. Returns parsed JSON (unknown: callers validate with Zod). */
export async function request(path: string, options: RequestOptions = {}): Promise<unknown> {
  let { res, data } = await send(path, options);

  if (res.status === 401 && !NO_REFRESH.has(path) && session.refreshToken() && (await refreshSession())) {
    ({ res, data } = await send(path, options));
  }

  if (!res.ok) {
    const body = data && typeof data === 'object' ? (data as { message?: unknown }) : null;
    const msg = (typeof body?.message === 'string' && body.message) || res.statusText || 'Request failed';
    const apiError = new ApiError(res.status, msg);
    if (res.status === 401 && !path.startsWith('/auth/')) onUnauthorized?.();
    throw toAppError(apiError);
  }
  return data;
}
